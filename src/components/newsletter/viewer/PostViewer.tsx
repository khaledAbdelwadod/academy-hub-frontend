/**
 * The full-screen viewer of one post (decision 0021): opened from a post's picture or comments button, it
 * shows the post over everything, like Facebook's. Below 1024 px wide it is a full-screen sheet; from 1024 px
 * it is a dark photo viewer with the media on one side and a panel on the other.
 */

import { useRef } from "react";
import type { ReactElement } from "react";
import { createPortal } from "react-dom";

import type { Post } from "../../../api/newsletterApi";
import { useModalDialog } from "../../../hooks/useModalDialog";
import { PostViewerCommentBox } from "./PostViewerCommentBox";
import { PostViewerComments } from "./PostViewerComments";
import { PostViewerMedia } from "./PostViewerMedia";
import { PostViewerPost } from "./PostViewerPost";
import { usePostComments } from "./usePostComments";
import type { ViewerStart } from "./usePostViewer";
import { useRevealComments } from "./useRevealComments";
import { useViewerDismiss } from "./useViewerDismiss";
import { useViewerReaction } from "./useViewerReaction";
import { useVisualViewportFit } from "./useVisualViewportFit";
import { ViewerHeader } from "./ViewerHeader";

/**
 * The window. It is `position: fixed` over the whole screen; its height and top follow the visible part of
 * the screen on a phone (`useVisualViewportFit`; 100dvh until that has run). Below 1024 px it is a column:
 * the top bar, one scrolling area, the comment box. From 1024 px (`lg:`) it is a dark grid of three rows
 * (top bar, scrolling body, comment box) and the layout classes below choose the columns.
 */
const DIALOG_CLASS =
  "fixed inset-x-0 top-[var(--viewer-top,0px)] m-0 flex h-[var(--viewer-height,100dvh)] max-h-none w-full max-w-none flex-col " +
  "overflow-hidden border-0 bg-white p-0 text-black " +
  "lg:inset-y-0 lg:grid lg:h-auto lg:grid-rows-[auto_minmax(0,1fr)_auto] lg:bg-black/90";

/** With pictures or videos: the media take the free width, the panel is 380 px (the second column). */
const WITH_MEDIA_CLASS = "lg:grid-cols-[minmax(0,1fr)_380px]";
const WITH_MEDIA_PANEL_CLASS = "lg:col-start-2";

/** Without them: one centred panel, 640 px wide (the first and only column). */
const WITHOUT_MEDIA_CLASS = "lg:grid-cols-[minmax(0,640px)] lg:justify-center";
const WITHOUT_MEDIA_PANEL_CLASS = "lg:col-start-1";

/**
 * The scrolling area of a phone's sheet: pictures, text, reactions and comments scroll together.
 * From 1024 px it is `display: contents`, so it has no box and its two children (the media and the body)
 * become cells of the dialog's grid instead.
 */
const SCROLL_AREA_CLASS = "min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white lg:contents";

/** The text, the reactions and the comments. On a wide screen they scroll inside the panel, under the author line. */
const BODY_CLASS =
  "bg-white px-4 py-3 lg:row-start-2 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain";

interface PostViewerProps {
  subdomain: string;
  /** The post as the feed has it now: reactions and the comment count follow the feed. */
  post: Post;
  currentUserId: number;
  /** Whether the current viewer is the academy's active manager (can delete anyone's comment). */
  isManager: boolean;
  /** Where to start: on which picture, and whether the comments come first. */
  start: ViewerStart;
  /** Called with the changed post (a new reaction, a new comment count) so the feed shows it too. */
  onPostChanged: (updated: Post) => void;
  /** Called to close the viewer (X, Esc, the browser's Back, a press on the dark background). */
  onClose: () => void;
}

/**
 * The viewer. It is a modal `<dialog>` with a name, drawn in the top layer through a portal so that the
 * card row and its wheel, key and swipe handlers never see anything that happens inside it. The page
 * behind is inert and keeps its scroll position; Esc closes it unless a reaction layer is open (that layer
 * takes the key first).
 *
 * @param props - The post, the viewer's identity, where to start, and the two callbacks.
 * @returns The dialog, rendered into the page's body.
 */
export function PostViewer({
  subdomain,
  post,
  currentUserId,
  isManager,
  start,
  onPostChanged,
  onClose,
}: PostViewerProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const commentsRef = useRef<HTMLElement>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const comments = usePostComments({ subdomain, post, onPostChanged });
  const reaction = useViewerReaction({ subdomain, post, onChanged: onPostChanged });
  const showComments = useRevealComments(commentsRef, commentInputRef, start.showComments);
  const dismissHandlers = useViewerDismiss(onClose);
  useModalDialog(dialogRef);
  useVisualViewportFit(dialogRef);

  const hasMedia = post.media.length > 0;
  const startIndex = Math.max(
    0,
    post.media.findIndex((item) => item.id === start.mediaId),
  );
  const panelClass = hasMedia ? WITH_MEDIA_PANEL_CLASS : WITHOUT_MEDIA_PANEL_CLASS;

  return createPortal(
    <dialog
      ref={dialogRef}
      // The card row and the Esc-to-go-back shortcut stay out of the way of an open `aria-modal` window (see keyboardGuards.ts).
      aria-modal="true"
      aria-label={`Post by ${post.author_first_name} ${post.author_last_name}`}
      {...dismissHandlers}
      className={`${DIALOG_CLASS} ${hasMedia ? WITH_MEDIA_CLASS : WITHOUT_MEDIA_CLASS}`}
    >
      <ViewerHeader post={post} onClose={onClose} className={panelClass} />

      <div className={SCROLL_AREA_CLASS}>
        {hasMedia && <PostViewerMedia media={post.media} startIndex={startIndex} />}
        <div className={`${BODY_CLASS} ${panelClass}`}>
          <PostViewerPost
            post={post}
            error={reaction.error}
            onReact={reaction.react}
            onShowComments={showComments}
          />
          <PostViewerComments
            ref={commentsRef}
            comments={comments}
            currentUserId={currentUserId}
            isManager={isManager}
            fillsPhoneScreen={start.showComments}
          />
        </div>
      </div>

      <PostViewerCommentBox
        onSubmit={comments.add}
        error={comments.actionError}
        className={`lg:row-start-3 ${panelClass}`}
        inputRef={commentInputRef}
      />
    </dialog>,
    document.body,
  );
}
