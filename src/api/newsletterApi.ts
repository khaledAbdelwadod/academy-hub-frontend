/**
 * API layer for academy newsletter posts: authoring and media. Comments and reactions are in
 * `newsletterFeedbackApi.ts`.
 */

import { API_BASE_URL, fetchCsrfToken, NewsletterError, readErrorDetail } from "./newsletterRequest";

export type ReactionType = "like" | "love" | "laugh" | "wow" | "sad" | "angry";

export const REACTION_TYPES: ReactionType[] = ["like", "love", "laugh", "wow", "sad", "angry"];

export interface PostMedia {
  id: number;
  media_type: "image" | "video";
  file: string;
  order: number;
}

/** Who may read a post: this academy's members, signed-in people who are not members, or both (decision 0040). */
export const POST_AUDIENCES = ["members", "visitors", "everyone"] as const;

export type PostAudience = (typeof POST_AUDIENCES)[number];

/** What is sent when a post is written or edited. Without `audience` the server keeps (or defaults) it. */
export interface PostDraft {
  body: string;
  /** Only a manager or admin may send it. */
  audience?: PostAudience;
}

export interface Post {
  id: number;
  audience: PostAudience;
  author_id: number;
  author_first_name: string;
  author_last_name: string;
  author_avatar: string | null;
  body: string;
  media: PostMedia[];
  comment_count: number;
  reaction_counts: Record<ReactionType, number>;
  my_reaction: ReactionType | null;
  created_at: string;
  updated_at: string;
}

export interface PostList {
  count: number;
  next: string | null;
  previous: string | null;
  results: Post[];
}

/**
 * List an academy's newsletter posts (paginated), for any active member.
 *
 * @param subdomain - The academy's subdomain.
 * @param url - Optional full URL (from a previous response's `next`/`previous`) to page through results.
 * @returns A page of posts.
 * @throws {NewsletterError} If the request fails.
 */
export async function listPosts(subdomain: string, url?: string): Promise<PostList> {
  const response = await fetch(url ?? `${API_BASE_URL}/api/academies/${subdomain}/posts/`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new NewsletterError("Could not load posts.");
  }
  return (await response.json()) as PostList;
}

/**
 * Create a new post (manager/admin only).
 *
 * @param subdomain - The academy's subdomain.
 * @param draft - The post's text and who may see it.
 * @returns The created post.
 * @throws {NewsletterError} If the request is invalid or fails.
 */
export async function createPost(subdomain: string, draft: PostDraft): Promise<Post> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify(draft),
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not create that post."));
  }
  return (await response.json()) as Post;
}

/**
 * Edit a post (the author or the academy's manager; the audience needs a manager or admin).
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @param draft - The new text and, if it may be changed, who may see it.
 * @returns The updated post.
 * @throws {NewsletterError} If the request is invalid or fails.
 */
export async function updatePost(subdomain: string, postId: number, draft: PostDraft): Promise<Post> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify(draft),
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not save that post."));
  }
  return (await response.json()) as Post;
}

/**
 * Delete a post (the author or the academy's manager).
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @throws {NewsletterError} If the request fails.
 */
export async function deletePost(subdomain: string, postId: number): Promise<void> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/`, {
    method: "DELETE",
    credentials: "include",
    headers: { "X-CSRFToken": csrfToken },
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not delete that post."));
  }
}

/**
 * Upload one photo or video to a post (the author or the academy's manager).
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @param file - The image or video file.
 * @returns The new media item.
 * @throws {NewsletterError} If the request is invalid or fails.
 */
export async function uploadPostMedia(subdomain: string, postId: number, file: File): Promise<PostMedia> {
  const csrfToken = await fetchCsrfToken();
  const formData = new FormData();
  formData.append("file", file);
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/media/`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": csrfToken },
    body: formData,
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not upload that file."));
  }
  return (await response.json()) as PostMedia;
}

/**
 * Remove one photo/video from a post (the author or the academy's manager).
 *
 * @param subdomain - The academy's subdomain.
 * @param postId - The post's id.
 * @param mediaId - The media item's id.
 * @throws {NewsletterError} If the request fails.
 */
export async function deletePostMedia(subdomain: string, postId: number, mediaId: number): Promise<void> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/posts/${postId}/media/${mediaId}/`, {
    method: "DELETE",
    credentials: "include",
    headers: { "X-CSRFToken": csrfToken },
  });
  if (!response.ok) {
    throw new NewsletterError(await readErrorDetail(response, "Could not remove that file."));
  }
}
