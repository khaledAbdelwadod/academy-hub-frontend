/** The Add member page's people search: debounced, asked only for a long enough word, loaded page by page. */

import { buildUserSearchPath, searchUsers } from "../api/addMemberApi";
import type { UserSearchCard, UserSearchPage } from "../api/addMemberApi";
import { ApiError } from "../api/apiClient";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

/** The server's rule: at least one of the first five words has this many characters. */
const MIN_WORD_LENGTH = 3;
const MAX_WORDS = 5;
const TOO_MANY_REQUESTS = 429;

/** Whether the server would look anything up for this text. */
function isSearchable(text: string): boolean {
  const words = text.trim().split(/\s+/).slice(0, MAX_WORDS);
  return words.some((word) => [...word].length >= MIN_WORD_LENGTH);
}

/** The search limit was reached; its message is shown for a first page and for a later one. */
class TooManySearchesError extends Error {
  constructor(options: ErrorOptions) {
    super("Too many searches. Try again later.", options);
  }
}

/** Fetch a page, with the page's own wording for a failure. An empty address is a search not made. */
async function fetchPeople(url: string, signal: AbortSignal): Promise<UserSearchPage> {
  if (!url) return { count: 0, next: null, results: [] };
  try {
    return await searchUsers(url, signal);
  } catch (error) {
    if (error instanceof ApiError && error.status === TOO_MANY_REQUESTS) {
      throw new TooManySearchesError({ cause: error });
    }
    throw new Error("Could not search.", { cause: error });
  }
}

const PEOPLE_SOURCE: PagedListSource<UserSearchCard> = {
  noun: "results",
  buildUrl: (subdomain, { q, limit }) =>
    isSearchable(q) ? buildUserSearchPath(subdomain, q, limit) : "",
  fetchPage: fetchPeople,
  fetchNextPage: fetchPeople,
  describeMoreError: (error) => (error instanceof TooManySearchesError ? error.message : undefined),
};

export interface UserSearch extends PagedList<UserSearchCard> {
  /** True while the typed text is too short to be searched for. */
  isTooShort: boolean;
  /** Which search the latest answer is for (it changes with each new one), or null while there is none. */
  answeredVersion: number | null;
}

/**
 * Keep the search results for what is typed.
 *
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @returns The list state and actions, and whether the text is too short.
 */
export function useUserSearch(subdomain: string, term: string): UserSearch {
  const list = usePagedList(PEOPLE_SOURCE, subdomain, term);
  // The empty answer kept for a short text must not read as "nobody was found" while the new one is due.
  const isAwaitingFirst = list.state.status === "ready" && !isSearchable(list.state.q);
  return {
    ...list,
    state: isAwaitingFirst ? { status: "loading" } : list.state,
    isTooShort: !isSearchable(term),
    answeredVersion: list.state.status === "ready" ? list.state.version : null,
  };
}
