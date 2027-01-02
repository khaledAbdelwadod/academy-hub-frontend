/** Reads every page of a short list the server pages, such as an academy's locations. */

import { logger } from "../utils/logger";
import { pathFromUrl } from "./apiClient";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not set");
}

const PAGE_SIZE = 100;
/** Far more than these lists hold; it only ends a server's endless chain of `next` links. */
const MAX_PAGES = 50;

type ListAnswer<T> = T[] | { next: string | null; results: T[] };

/**
 * Ask for a list, then follow each `next` link until there is none. It also stops, with what it has, at a
 * link it has already followed or after `MAX_PAGES` pages.
 *
 * @param path - The list's path after the API host, starting with "/api/", without a query.
 * @param toError - Makes the error to throw when the server refuses a page.
 * @returns Every item, in the server's order.
 * @throws {Error} The error from `toError`, or the browser's own when the server can't be reached.
 */
export async function listAllPages<T>(path: string, toError: () => Error): Promise<T[]> {
  const items: T[] = [];
  let next: string | null = `${path}?limit=${PAGE_SIZE}`;
  const followed = new Set<string>();
  while (next) {
    if (followed.has(next) || followed.size >= MAX_PAGES) {
      logger.warn("Stopped reading a list's pages", { path, pages: followed.size });
      break;
    }
    followed.add(next);
    const response: Response = await fetch(`${API_BASE_URL}${next}`, { credentials: "include" });
    if (!response.ok) throw toError();
    // The shape is the API's contract: a page, or a plain list where it is not paged.
    const data = (await response.json()) as ListAnswer<T>;
    if (Array.isArray(data)) return data;
    items.push(...data.results);
    // Only the path and query are kept, so the request goes to the configured API host.
    next = data.next ? pathFromUrl(data.next) : null;
  }
  return items;
}
