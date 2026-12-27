/** A searchable list shown as cards: debounced search, loading page by page, and refreshing after a change. */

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
export interface PagedListSource<Item> {
  /** What is listed, plural and lower case, for error messages and logs. */
  noun: string;
  /** The first page's address for a search and page size. */
  buildUrl: (subdomain: string, query: { q: string; limit: string }) => string;
  fetchPage: (url: string, signal: AbortSignal) => Promise<ListPage<Item>>;
  /** Fetch the page a previous response's `next` link points to. */
  fetchNextPage: (next: string, signal: AbortSignal) => Promise<ListPage<Item>>;
}

/** What the list was last asked for. A new `version` means "fetch again". */
interface ListRequest {
  q: string;
  limit: number;
  version: number;
}

export type PagedListState<Item> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      /** The search and the request these items answer. */
      q: string;
      version: number;
      items: Item[];
      count: number;
      next: string | null;
      more: "idle" | "loading" | "error";
    };

export interface PagedList<Item> {
  state: PagedListState<Item>;
  /** True while the shown items are older than the search box or the last change. */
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
function useFirstPage<Item>(
  source: PagedListSource<Item>,
  subdomain: string,
  request: ListRequest,
  setState: (state: PagedListState<Item>) => void,
): void {
  useEffect(() => {
    const controller = new AbortController();
    const { q, limit, version } = request;
    const url = source.buildUrl(subdomain, { q, limit: String(limit) });

    async function load(): Promise<void> {
      try {
        const page = await source.fetchPage(url, controller.signal);
        const { results: items, count, next } = page;
        setState({ status: "ready", q, version, items, count, next, more: "idle" });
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
function useLoadMore<Item extends { id: number }>(
  source: PagedListSource<Item>,
  state: PagedListState<Item>,
  setState: (change: (current: PagedListState<Item>) => PagedListState<Item>) => void,
  isUpdating: boolean,
  request: ListRequest,
): () => void {
  const moreController = useRef<AbortController | null>(null);

  // A new request makes a "load more" still under way out of date.
  useEffect(() => () => moreController.current?.abort(), [request]);

  return useCallback(() => {
    if (state.status !== "ready" || isUpdating || !state.next || state.more === "loading") return;
    const { next, version } = state;
    const controller = new AbortController();
    moreController.current = controller;
    type Ready = Extract<PagedListState<Item>, { status: "ready" }>;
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
        update((ready) => ({ ...ready, more: "error" }));
      });
  }, [source, state, isUpdating, setState]);
}

/**
 * Keep an academy's list for a search term.
 *
 * @param source - Where the list comes from.
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @returns The list state and the actions to load more, refresh and retry.
 */
export function usePagedList<Item extends { id: number }>(
  source: PagedListSource<Item>,
  subdomain: string,
  term: string,
): PagedList<Item> {
  const [request, setRequest] = useState<ListRequest>({ q: "", limit: PAGE_SIZE, version: 0 });
  const [state, setState] = useState<PagedListState<Item>>({ status: "loading" });
  const q = term.trim();

  useFirstPage(source, subdomain, request, setState);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setRequest((current) =>
        current.q === q ? current : { q, limit: PAGE_SIZE, version: current.version + 1 },
      );
    }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [q]);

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

  return { state, isUpdating, loadMore, refresh, retry };
}
