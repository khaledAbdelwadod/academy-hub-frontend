/** The Members page's list: debounced search, loading page by page, and refreshing after a change. */

import { useCallback, useEffect, useRef, useState } from "react";

import { buildMembersUrl, listMembers, listNextMembers } from "../api/managerMembersApi";
import type { ManagerMemberList, ManagerMemberRow } from "../api/managerMembersApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

/** Members per request; it divides evenly by the grid's 2, 3 and 4 columns. */
const PAGE_SIZE = 24;
const SEARCH_DELAY_MS = 300;
/** Active members first (statuses sort alphabetically), newest first within each status. */
const ORDERING = "status,-joined_at";
const LOAD_ERROR = "Could not load members.";

/** What the list was last asked for. A new `version` means "fetch again". */
interface ListRequest {
  q: string;
  limit: number;
  version: number;
}

export type MemberListState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      /** The search and the request these members answer. */
      q: string;
      version: number;
      members: ManagerMemberRow[];
      count: number;
      next: string | null;
      more: "idle" | "loading" | "error";
    };

export interface MemberList {
  state: MemberListState;
  /** True while the shown members are older than the search box or the last change. */
  isUpdating: boolean;
  loadMore: () => void;
  /** Fetch the members already shown again, keeping them on screen meanwhile. */
  refresh: () => void;
  /** Start over after an error. */
  retry: () => void;
}

/** Add a following page, skipping members already listed (the offset shifts when members change). */
function appendPage(shown: ManagerMemberRow[], page: ManagerMemberList): ManagerMemberRow[] {
  const shownIds = new Set(shown.map((member) => member.id));
  return [...shown, ...page.results.filter((member) => !shownIds.has(member.id))];
}

/** Fetch the first page for each new request; a newer request cancels the one before. */
function useFirstPage(
  subdomain: string,
  request: ListRequest,
  setState: (state: MemberListState) => void,
): void {
  useEffect(() => {
    const controller = new AbortController();
    const { q, limit, version } = request;
    const url = buildMembersUrl(subdomain, { q, ordering: ORDERING, limit: String(limit) });

    async function load(): Promise<void> {
      try {
        const page = await listMembers(url, undefined, controller.signal);
        const { results: members, count, next } = page;
        setState({ status: "ready", q, version, members, count, next, more: "idle" });
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = toErrorMessage(error, LOAD_ERROR);
        logger.error("Failed to load academy members", { subdomain, error: message });
        setState({ status: "error", message });
      }
    }

    void load();
    return () => controller.abort();
  }, [subdomain, request, setState]);
}

/**
 * Keep the academy's member list for a search term.
 *
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @returns The list state and the actions to load more, refresh and retry.
 */
export function useMemberList(subdomain: string, term: string): MemberList {
  const [request, setRequest] = useState<ListRequest>({ q: "", limit: PAGE_SIZE, version: 0 });
  const [state, setState] = useState<MemberListState>({ status: "loading" });
  const moreController = useRef<AbortController | null>(null);
  const q = term.trim();

  useFirstPage(subdomain, request, setState);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setRequest((current) =>
        current.q === q ? current : { q, limit: PAGE_SIZE, version: current.version + 1 },
      );
    }, SEARCH_DELAY_MS);
    return () => window.clearTimeout(timeout);
  }, [q]);

  // A new request makes a "load more" still under way out of date.
  useEffect(() => () => moreController.current?.abort(), [request]);

  const isUpdating = state.status === "ready" && (state.version !== request.version || state.q !== q);

  const loadMore = useCallback(() => {
    if (state.status !== "ready" || isUpdating || !state.next || state.more === "loading") return;
    const { next, version } = state;
    const controller = new AbortController();
    moreController.current = controller;
    const update = (change: (ready: Extract<MemberListState, { status: "ready" }>) => MemberListState): void =>
      setState((current) => (current.status === "ready" && current.version === version ? change(current) : current));

    update((ready) => ({ ...ready, more: "loading" }));
    listNextMembers(next, controller.signal)
      .then((page) =>
        update((ready) => ({
          ...ready,
          members: appendPage(ready.members, page),
          count: page.count,
          next: page.next,
          more: "idle",
        })),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        logger.error("Failed to load more members", { error: toErrorMessage(error, LOAD_ERROR) });
        update((ready) => ({ ...ready, more: "error" }));
      });
  }, [state, isUpdating]);

  const shownCount = state.status === "ready" ? state.members.length : 0;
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
