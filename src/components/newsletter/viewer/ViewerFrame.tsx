/** The full-screen window of a post: close button, author line, the media and a body; shared by both viewers. */

import { useRef } from "react";
import type { ReactElement, ReactNode } from "react";
import { createPortal } from "react-dom";

import type { PostMedia } from "../../../api/newsletterApi";
import { useModalDialog } from "../../../hooks/useModalDialog";
import { PostViewerMedia } from "./PostViewerMedia";
import { useViewerDismiss } from "./useViewerDismiss";
import { useVisualViewportFit } from "./useVisualViewportFit";
import { ViewerHeader } from "./ViewerHeader";
import type { ViewerHeaderPost } from "./ViewerHeader";

/**
 * The window. It is `position: fixed` over the whole screen; its height and top follow the visible part of
 * the screen on a phone (`useVisualViewportFit`; 100dvh until that has run). Below 1024 px it is a column:
 * the top bar, one scrolling area, the footer. From 1024 px (`lg:`) it is a dark grid of three rows
 * (top bar, scrolling body, footer) and the layout classes below choose the columns.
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
 * The scrolling area of a phone's sheet: pictures, text and what follows scroll together.
 * From 1024 px it is `display: contents`, so it has no box and its two children (the media and the body)
 * become cells of the dialog's grid instead.
 */
const SCROLL_AREA_CLASS = "min-h-0 flex-1 overflow-y-auto overscroll-contain bg-white lg:contents";

/** The body under the media. On a wide screen it scrolls inside the panel, under the author line. */
const BODY_CLASS =
  "bg-white px-4 py-3 lg:row-start-2 lg:min-h-0 lg:overflow-y-auto lg:overscroll-contain";

interface ViewerFrameProps {
  post: ViewerHeaderPost;
  media: PostMedia[];
  /** The picture or video to start on, or null to start on the first one. */
  startMediaId: number | null;
  /** Called to close the viewer (X, Esc, the browser's Back, a press on the dark background). */
  onClose: () => void;
  /** The body of the panel. */
  children: ReactNode;
  /** What stays under the body, given the classes that place it in the panel's column. */
  renderFooter?: (panelClassName: string) => ReactNode;
}

/**
 * The frame. It is a modal `<dialog>` with a name, drawn in the top layer through a portal so that the
 * card row and its wheel, key and swipe handlers never see anything that happens inside it. The page
 * behind is inert and keeps its scroll position; Esc closes it unless a reaction layer is open (that layer
 * takes the key first).
 *
 * @param props - The post's author and media, where to start, the content and the close action.
 * @returns The dialog, rendered into the page's body.
 */
export function ViewerFrame({
  post,
  media,
  startMediaId,
  onClose,
  children,
  renderFooter,
}: ViewerFrameProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const dismissHandlers = useViewerDismiss(onClose);
  useModalDialog(dialogRef);
  useVisualViewportFit(dialogRef);

  const hasMedia = media.length > 0;
  const startIndex = Math.max(
    0,
    media.findIndex((item) => item.id === startMediaId),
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
        {hasMedia && <PostViewerMedia media={media} startIndex={startIndex} />}
        <div className={`${BODY_CLASS} ${panelClass}`}>{children}</div>
      </div>

      {renderFooter?.(panelClass)}
    </dialog>,
    document.body,
  );
}
