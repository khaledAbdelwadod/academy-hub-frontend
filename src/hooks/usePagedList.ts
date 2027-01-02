/** A searchable list shown as cards: debounced search, a filter, loading page by page, and refreshing after a change. */

import { useCallback, useEffect, useRef, useState } from "react";

import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

/** Items per request; it divides evenly by the grid's 2, 3 and 4 columns. */
const PAGE_SIZE = 24;
const SEARCH_DELAY_MS = 300;

/** One page of a paginated list, as the API sends it. */
export interface ListPage<Item> {
  count: number;
  next: string | null;
  results: Item[];
}

/** Where a list comes from. Pass a module-level constant: the hook reloads when it changes. */
export interface PagedListSource<Item, Filter extends string = never> {
  /** What is listed, plural and lower case, for error messages and logs. */
  noun: string;
  /** The first page's address for a search, a filter ("" for none) and a page size. */
  buildUrl: (subdomain: string, query: { q: string; filter: Filter | ""; limit: string }) => string;
  fetchPage: (url: string, signal: AbortSignal) => Promise<ListPage<Item>>;
  /** Fetch the page a previous response's `next` link points to. */
  fetchNextPage: (next: string, signal: AbortSignal) => Promise<ListPage<Item>>;
  /** The line for a failed "load more" that needs its own wording; undefined keeps the usual one. */
  describeMoreError?: (error: unknown) => string | undefined;
}

/** What the list was last asked for. A new `version` means "fetch again". */
interface ListRequest<Filter extends string> {
  q: string;
  filter: Filter | "";
  limit: number;
  version: number;
}

export type PagedListState<Item, Filter extends string = never> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      /** The search, the filter and the request these items answer. */
      q: string;
      filter: Filter | "";
      version: number;
      items: Item[];
      count: number;
      next: string | null;
      more: "idle" | "loading" | "error";
      /** The source's own line for the failed "load more", if it has one. */
      moreErrorMessage?: string | undefined;
    };

export interface PagedList<Item, Filter extends string = never> {
  state: PagedListState<Item, Filter>;
  /** The chosen filter, "" for none. */
  filter: Filter | "";
  /** Choose a filter: the list starts again from its first page, with what is in the search box. */
  setFilter: (filter: Filter | "") => void;
  /** True while the shown items are older than the search box, the filter or the last change. */
  isUpdating: boolean;
  loadMore: () => void;
  /** Fetch the items already shown again, keeping them on screen meanwhile. */
  refresh: () => void;
  /** Start over after an error. */
  retry: () => void;
}

/** Add a following page, skipping items already listed (the offset shifts when the list changes). */
function appendPage<Item extends { id: number }>(shown: Item[], added: Item[]): Item[] {
  const shownIds = new Set(shown.map((item) => item.id));
  return [...shown, ...added.filter((item) => !shownIds.has(item.id))];
}

/** Fetch the first page for each new request; a newer request cancels the one before. */
function useFirstPage<Item, Filter extends string>(
  source: PagedListSource<Item, Filter>,
  subdomain: string,
  request: ListRequest<Filter>,
  setState: (state: PagedListState<Item, Filter>) => void,
): void {
  useEffect(() => {
    const controller = new AbortController();
    const { q, filter, limit, version } = request;
    const url = source.buildUrl(subdomain, { q, filter, limit: String(limit) });

    async function load(): Promise<void> {
      try {
        const page = await source.fetchPage(url, controller.signal);
        const { results: items, count, next } = page;
        setState({ status: "ready", q, filter, version, items, count, next, more: "idle" });
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = toErrorMessage(error, `Could not load ${source.noun}.`);
        logger.error(`Failed to load academy ${source.noun}`, { subdomain, error: message });
        setState({ status: "error", message });
      }
    }

    void load();
    return () => controller.abort();
  }, [source, subdomain, request, setState]);
}

/** Ask for the following page and add it to the list, unless the list has been asked for anew meanwhile. */
function useLoadMore<Item extends { id: number }, Filter extends string>(
  source: PagedListSource<Item, Filter>,
  state: PagedListState<Item, Filter>,
  setState: (change: (current: PagedListState<Item, Filter>) => PagedListState<Item, Filter>) => void,
  isUpdating: boolean,
  request: ListRequest<Filter>,
): () => void {
  const moreController = useRef<AbortController | null>(null);

  // A new request makes a "load more" still under way out of date.
  useEffect(() => () => moreController.current?.abort(), [request]);

  return useCallback(() => {
    if (state.status !== "ready" || isUpdating || !state.next || state.more === "loading") return;
    const { next, version } = state;
    const controller = new AbortController();
    moreController.current = controller;
    type Ready = Extract<PagedListState<Item, Filter>, { status: "ready" }>;
    const update = (change: (ready: Ready) => Ready): void =>
      setState((current) => (current.status === "ready" && current.version === version ? change(current) : current));

    update((ready) => ({ ...ready, more: "loading" }));
    source
      .fetchNextPage(next, controller.signal)
      .then((page) =>
        update((ready) => ({
          ...ready,
          items: appendPage(ready.items, page.results),
          count: page.count,
          next: page.next,
          more: "idle",
        })),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = toErrorMessage(error, `Could not load ${source.noun}.`);
        logger.error(`Failed to load more ${source.noun}`, { error: message });
        const moreErrorMessage = source.describeMoreError?.(error);
        update((ready) => ({ ...ready, more: "error", moreErrorMessage }));
      });
  }, [source, state, isUpdating, setState]);
}

/**
 * Keep an academy's list for a search term and a filter.
 *
 * @param source - Where the list comes from.
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @param initialFilter - The filter to start with, for a page that comes back with one already chosen.
 * @returns The list state, the chosen filter and the actions to filter, load more, refresh and retry.
 */
export function usePagedList<Item extends { id: number }, Filter extends string = never>(
  source: PagedListSource<Item, Filter>,
  subdomain: string,
  term: string,
  initialFilter: Filter | "" = "",
): PagedList<Item, Filter> {
  // The first request already carries a search and filter the page starts with, so it is asked for only once.
  const [request, setRequest] = useState<ListRequest<Filter>>(() => ({
    q: term.trim(),
    filter: initialFilter,
    limit: PAGE_SIZE,
    version: 0,
  }));
  const [state, setState] = useState<PagedListState<Item, Filter>>({ status: "loading" });
  const q = term.trim();

  useFirstPage(source, subdomain, request, setState);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setRequest((current) =>
        current.q === q ? current : { ...current, q, limit: PAGE_SIZE, version: current.version + 1 },
      );
    }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [q]);

  // A click is not typing: the filter is asked for at once, taking the search text along without its delay.
  const setFilter = useCallback(
    (filter: Filter | "") => {
      setRequest((current) =>
        current.filter === filter ? current : { q, filter, limit: PAGE_SIZE, version: current.version + 1 },
      );
    },
    [q],
  );

  const isUpdating = state.status === "ready" && (state.version !== request.version || state.q !== q);
  const loadMore = useLoadMore(source, state, setState, isUpdating, request);

  const shownCount = state.status === "ready" ? state.items.length : 0;
  const refresh = useCallback(() => {
    setRequest((current) => ({
      ...current,
      limit: Math.max(PAGE_SIZE, shownCount),
      version: current.version + 1,
    }));
  }, [shownCount]);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    setRequest((current) => ({ ...current, limit: PAGE_SIZE, version: current.version + 1 }));
  }, []);

  return { state, filter: request.filter, setFilter, isUpdating, loadMore, refresh, retry };
}
