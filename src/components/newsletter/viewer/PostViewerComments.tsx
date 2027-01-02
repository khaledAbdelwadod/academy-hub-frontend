/** The comments section of the viewer: the list, and what shows while it loads, fails or is empty. */

import { useId } from "react";
import type { ReactElement, Ref } from "react";

import type { PostComment } from "../../../api/newsletterFeedbackApi";
import { formatPostDateTime } from "../../../utils/postFormatting";
import { SmallButton } from "../../ui/SmallButton";
import { PersonAvatar } from "../PersonAvatar";
import type { PostComments } from "./usePostComments";

/** Scrolls the element it is attached to into view once, when it appears (used by a comment just added). */
function revealOnMount(element: HTMLElement | null): void {
  element?.scrollIntoView({ block: "nearest" });
}

const DELETE_BUTTON_CLASS =
  "-my-2 px-1 py-2 font-semibold text-red-500 transition-colors hover:text-red-600 " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pine";

interface CommentItemProps {
  comment: PostComment;
  canDelete: boolean;
  /** True for the comment this member has just added: it scrolls into view. */
  isNew: boolean;
  onDelete: (comment: PostComment) => void;
}

/** One comment: the author's avatar, a bubble with their name and text, then the time and "Delete". */
function CommentItem({ comment, canDelete, isNew, onDelete }: CommentItemProps): ReactElement {
  const authorName = `${comment.author_first_name} ${comment.author_last_name}`;
  return (
    <li ref={isNew ? revealOnMount : undefined} className="flex items-start gap-2">
      <PersonAvatar
        avatarUrl={comment.author_avatar}
        firstName={comment.author_first_name}
        lastName={comment.author_last_name}
        className="size-8 text-[11px]"
      />
      <div className="min-w-0 flex-1">
        <div className="rounded-2xl bg-mint/10 px-3 py-2 text-sm">
          <p className="font-semibold text-black">
            <bdi>{authorName}</bdi>
          </p>
          <p className="user-text whitespace-pre-wrap text-black/80 [overflow-wrap:anywhere]">
            {comment.body}
          </p>
        </div>
        <p className="mt-0.5 flex items-center gap-3 px-3 text-xs text-black/40">
          <time dateTime={comment.created_at}>{formatPostDateTime(comment.created_at)}</time>
          {canDelete && (
            <button
              type="button"
              aria-label={`Delete the comment by ${authorName}`}
              onClick={() => onDelete(comment)}
              className={DELETE_BUTTON_CLASS}
            >
              Delete
            </button>
          )}
        </p>
      </div>
    </li>
  );
}

interface PostViewerCommentsProps {
  comments: PostComments;
  currentUserId: number;
  /** Whether the current viewer is the academy's active manager (can delete anyone's comment). */
  isManager: boolean;
  /**
   * On a phone, make the section at least as tall as the scrolling area, so the viewer can scroll it to the
   * top at once (before the comments have loaded, the content is too short to scroll that far).
   */
  fillsPhoneScreen: boolean;
  /** The section itself, so the viewer can scroll to it. */
  ref?: Ref<HTMLElement>;
}

/**
 * The height that fills the phone's scrolling area: the screen less the top bar (60 px) and the comment box
 * (about 67 px). From 1024 px wide the comments have their own scrolling panel, so there is no minimum.
 */
const FILLS_PHONE_SCREEN_CLASS = "min-h-[calc(100dvh-8rem)] lg:min-h-0";

/**
 * The comments of the post, oldest first, under a "Comments" heading. It shows each state: a loading line,
 * an error with "Try again", a short invitation when there are no comments yet, and the list. Failed adds
 * and deletes are reported next to the comment box, not here. A comment can be deleted by its author and by
 * the academy's manager, after the member confirms.
 *
 * @param props - The comments, who is looking, whether to fill the phone's screen, and the section's ref.
 * @returns The section.
 */
export function PostViewerComments({
  comments,
  currentUserId,
  isManager,
  fillsPhoneScreen,
  ref,
}: PostViewerCommentsProps): ReactElement {
  const headingId = useId();
  const { state, addedCommentId, retry } = comments;

  function handleDelete(comment: PostComment): void {
    if (window.confirm("Delete this comment?")) void comments.remove(comment);
  }

  return (
    <section
      ref={ref}
      aria-labelledby={headingId}
      className={`mt-4 border-t border-mint pt-3 ${fillsPhoneScreen ? FILLS_PHONE_SCREEN_CLASS : ""}`}
    >
      <h2 id={headingId} className="mb-3 text-sm font-semibold text-black">
        Comments
      </h2>

      {state.status === "loading" && (
        <p role="status" className="text-sm text-black/50">
          Loading comments…
        </p>
      )}

      {state.status === "error" && (
        <div role="alert" className="flex flex-col items-start gap-2 text-sm text-red-500">
          <p>Could not load the comments.</p>
          <SmallButton type="button" onClick={retry}>
            Try again
          </SmallButton>
        </div>
      )}

      {state.status === "ready" && state.comments.length === 0 && (
        <p className="text-sm text-black/50">No comments yet. Be the first to write one.</p>
      )}

      {state.status === "ready" && state.comments.length > 0 && (
        <ul className="flex flex-col gap-3">
          {state.comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              canDelete={isManager || comment.author_id === currentUserId}
              isNew={comment.id === addedCommentId}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
