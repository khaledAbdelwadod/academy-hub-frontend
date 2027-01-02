/** API layer for what members add to a newsletter post: comments and reactions. */

import type { ReactionType } from "./newsletterApi";
import { API_BASE_URL, fetchCsrfToken, NewsletterError, readErrorDetail } from "./newsletterRequest";

export interface PostComment {
  id: number;
  author_id: number;
  author_first_name: string;
  author_last_name: string;
  author_avatar: string | null;
  body: string;
  created_at: string;
}

export interface PostCommentList {
  count: number;
  next: string | null;
  previous: string | null;
  results: PostComment[];
}

function unwrapList<T>(data: T[] | { results: T[] }): T[] {
  return Array.isArray(data) ? data : data.results;
}

/**
 * List a post's comments, for any active member.
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @returns The post's comments, oldest first.
 * @throws {NewsletterError} If the request fails.
 */
export async function listComments(subdomain: string, postId: number): Promise<PostComment[]> {
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/comments/`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new NewsletterError("Could not load comments.");
  }
  const data = (await response.json()) as PostComment[] | PostCommentList;
  return unwrapList(data);
}

/**
 * Add a comment to a post (any active member).
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @param body - The comment's text.
 * @returns The created comment.
 * @throws {NewsletterError} If the request is invalid or fails.
 */
export async function createComment(subdomain: string, postId: number, body: string): Promise<PostComment> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/comments/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify({ body }),
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not add that comment."));
  }
  return (await response.json()) as PostComment;
}

/**
 * Delete a comment (the comment's author or the academy's manager).
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @param commentId - The comment's id.
 * @throws {NewsletterError} If the request fails.
 */
export async function deleteComment(subdomain: string, postId: number, commentId: number): Promise<void> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(
    `${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/comments/${commentId}/`,
    { method: "DELETE", credentials: "include", headers: { "X-CSRFToken": csrfToken } },
  );
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not delete that comment."));
  }
}

/**
 * Set (or change) the current user's reaction to a post.
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @param reactionType - The reaction to set.
 * @throws {NewsletterError} If the request fails.
 */
export async function setReaction(subdomain: string, postId: number, reactionType: ReactionType): Promise<void> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/reaction/`, {
    method: "PUT",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify({ reaction_type: reactionType }),
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not react to that post."));
  }
}

/**
 * Remove the current user's reaction to a post, if any.
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @throws {NewsletterError} If the request fails.
 */
export async function removeReaction(subdomain: string, postId: number): Promise<void> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/reaction/`, {
    method: "DELETE",
    credentials: "include",
    headers: { "X-CSRFToken": csrfToken },
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not remove your reaction."));
  }
}
