/** A post's comments inside the viewer: loading them, adding one, deleting one, and keeping the post's count right. */

import { useEffect, useState } from "react";

import type { Post } from "../../../api/newsletterApi";
import type { PostComment } from "../../../api/newsletterFeedbackApi";
import { createComment, deleteComment, listComments } from "../../../api/newsletterFeedbackApi";
import { toErrorMessage } from "../../../utils/errorMessage";
import { logger } from "../../../utils/logger";

/** The comments list: still loading, failed to load, or ready (an empty list is a ready one). */
export type CommentsState =
  { status: "loading" } | { status: "error" } | { status: "ready"; comments: PostComment[] };

/** What the comments part of the viewer shows and can do. */
export interface PostComments {
  state: CommentsState;
  /** The comment this member just added, so the list can scroll it into view. Null before they add one. */
  addedCommentId: number | null;
  /** The message of the last add or delete that failed, or null. */
  actionError: string | null;
  /** Add a comment. Resolves to true when it was added (so the box can empty itself), false when it failed. */
  add: (body: string) => Promise<boolean>;
  /** Delete a comment (the caller has already asked the member to confirm). */
  remove: (comment: PostComment) => Promise<void>;
  /** Try loading the list again after it failed. */
  retry: () => void;
}

interface UsePostCommentsOptions {
  subdomain: string;
  /** The post as the feed has it now; the hook reports a changed comment count through `onPostChanged`. */
  post: Post;
  onPostChanged: (updated: Post) => void;
}

/**
 * Load the post's comments when the viewer opens, and add and delete them with today's API calls. A new
 * comment is in the list at once, and the post's comment count in the feed moves with it.
 *
 * @param options - The academy, the post, and what to call when the post's count changes.
 * @returns The comments and the actions on them.
 */
export function usePostComments({
  subdomain,
  post,
  onPostChanged,
}: UsePostCommentsOptions): PostComments {
  const [state, setState] = useState<CommentsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [addedCommentId, setAddedCommentId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    // The viewer may close, or the member may retry, before an answer arrives: only the latest request counts.
    let isCurrent = true;
    listComments(subdomain, post.id)
      .then((comments) => {
        if (isCurrent) setState({ status: "ready", comments });
      })
      .catch((error: unknown) => {
        logger.error("Could not load a post's comments", {
          postId: post.id,
          error: toErrorMessage(error, "unknown"),
        });
        if (isCurrent) setState({ status: "error" });
      });
    return () => {
      isCurrent = false;
    };
  }, [subdomain, post.id, attempt]);

  async function add(body: string): Promise<boolean> {
    setActionError(null);
    try {
      const comment = await createComment(subdomain, post.id, body);
      setState((current) =>
        current.status === "ready"
          ? { status: "ready", comments: [...current.comments, comment] }
          : current,
      );
      setAddedCommentId(comment.id);
      onPostChanged({ ...post, comment_count: post.comment_count + 1 });
      return true;
    } catch (error: unknown) {
      logger.error("Could not add a comment", {
        postId: post.id,
        error: toErrorMessage(error, "unknown"),
      });
      setActionError(toErrorMessage(error, "Could not add that comment."));
      return false;
    }
  }

  async function remove(comment: PostComment): Promise<void> {
    setActionError(null);
    try {
      await deleteComment(subdomain, post.id, comment.id);
      setState((current) =>
        current.status === "ready"
          ? { status: "ready", comments: current.comments.filter((item) => item.id !== comment.id) }
          : current,
      );
      onPostChanged({ ...post, comment_count: Math.max(0, post.comment_count - 1) });
    } catch (error: unknown) {
      logger.error("Could not delete a comment", {
        postId: post.id,
        error: toErrorMessage(error, "unknown"),
      });
      setActionError(toErrorMessage(error, "Could not delete that comment."));
    }
  }

  function retry(): void {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  return { state, addedCommentId, actionError, add, remove, retry };
}
