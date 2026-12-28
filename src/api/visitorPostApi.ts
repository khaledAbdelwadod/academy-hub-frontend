/** API layer for the posts an academy shows to signed-in people who are not its members (decision 0040). */

import type { Post } from "./newsletterApi";
import { apiRequest, pathFromUrl } from "./apiClient";

/** A post as a non-member gets it: read-only, without anything personal to the reader. */
export type VisitorPost = Pick<
  Post,
  | "id"
  | "author_first_name"
  | "author_last_name"
  | "author_avatar"
  | "body"
  | "media"
  | "comment_count"
  | "reaction_counts"
  | "created_at"
>;

export interface VisitorPostList {
  count: number;
  next: string | null;
  results: VisitorPost[];
}

/**
 * The address of the first page of an academy's public posts.
 *
 * @param subdomain - The academy's subdomain.
 * @param limit - Posts per page (the server allows at most 50).
 * @returns The path after the API host.
 */
export function buildVisitorPostsPath(subdomain: string, limit: string): string {
  const params = new URLSearchParams({ limit });
  return `/api/academies/${encodeURIComponent(subdomain)}/visitor-posts/?${params.toString()}`;
}

/**
 * Load one page of public posts, newest first.
 *
 * Only the path and query of `url` are used, so a `next` link always goes to the configured API host.
 *
 * @param url - A path from `buildVisitorPostsPath`, or a previous response's `next` link.
 * @returns The page of posts.
 * @throws {ApiError} If the request fails, including 403 for an active member.
 */
export async function listVisitorPosts(url: string): Promise<VisitorPostList> {
  const response = await apiRequest("GET", pathFromUrl(url), { fallbackError: "Could not load the news." });
  // Safe cast: the shape of a successful answer is fixed by the backend's visitor serializer.
  return (await response.json()) as VisitorPostList;
}
