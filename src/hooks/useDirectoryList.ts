/** The academies list, searched by name and loaded page by page. */

import { buildDirectoryPath, listDirectoryAcademies } from "../api/directoryApi";
import type { DirectoryAcademy, DirectoryPage } from "../api/directoryApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

/** Fetch a page, with the screen's own wording for a failure. */
async function fetchAcademies(url: string, signal: AbortSignal): Promise<DirectoryPage> {
  try {
    return await listDirectoryAcademies(url, signal);
  } catch (error) {
    throw new Error("Could not load academies.", { cause: error });
  }
}

const DIRECTORY_SOURCE: PagedListSource<DirectoryAcademy> = {
  noun: "academies",
  buildUrl: (_subdomain, { q, limit }) => buildDirectoryPath(q, limit),
  fetchPage: fetchAcademies,
  fetchNextPage: fetchAcademies,
};

/**
 * Keep the academies list for a search term.
 *
 * @param term - What is in the search box, as typed; "" for all.
 * @returns The list state and the actions to load more and retry.
 */
export function useDirectoryList(term: string): PagedList<DirectoryAcademy> {
  // The list is the whole platform's, so there is no academy to key it by.
  return usePagedList(DIRECTORY_SOURCE, "", term);
}
