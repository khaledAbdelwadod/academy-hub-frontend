/**
 * Opening and closing a post's full-screen viewer: what it was opened for, the history entry that makes the
 * Back button close it, and giving focus back to the control that opened it.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { logger } from "../../../utils/logger";

/** What the viewer is opened for. */
export interface ViewerStart {
  /** The picture or video to start on, or null to start on the first one. */
  mediaId: number | null;
  /** Start with the comments in view (the comments button) instead of the top of the post. */
  showComments: boolean;
}

/** The viewer's state and the two ways to change it. */
export interface PostViewerControls {
  /** What the viewer was opened for, or null while it is closed. */
  start: ViewerStart | null;
  /** Open the viewer; `opener` is the control to give focus back to when it closes. */
  open: (start: ViewerStart, opener: HTMLElement) => void;
  /** Ask the viewer to close (the X button, Esc, a press on the background). It is idempotent. */
  close: () => void;
}

/** Marks the history entry that opening the viewer adds. */
const VIEWER_ENTRY_MARK = "postViewerEntry";

/** The current history entry's data, as a plain object (React Router keeps its own data in it). */
function readHistoryState(): Record<string, unknown> {
  const state: unknown = window.history.state;
  return typeof state === "object" && state !== null ? { ...state } : {};
}

/**
 * Track one post's viewer.
 *
 * Opening adds a history entry with the same address (so no new route and nothing for the router to load),
 * which is what makes the browser's and the phone's Back button close the viewer instead of leaving the
 * page. Every way of closing goes through that entry: the X button, Esc and a press on the background ask
 * the browser to go back, and the `popstate` that follows closes the viewer, so there is one path and the
 * history never gets out of step. The router's own entry data is copied into the new entry, so the router
 * still reads it as the same page.
 *
 * Focus returns to the opener only after the viewer is gone and the page behind it is no longer inert,
 * which is why it happens in an effect and not inside `close`.
 *
 * @returns What the viewer is open for, and the functions to open and close it.
 */
export function usePostViewer(): PostViewerControls {
  const [start, setStart] = useState<ViewerStart | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const isClosingRef = useRef(false);

  const open = useCallback((nextStart: ViewerStart, opener: HTMLElement) => {
    openerRef.current = opener;
    isClosingRef.current = false;
    window.history.pushState({ ...readHistoryState(), [VIEWER_ENTRY_MARK]: true }, "");
    logger.debug("Post viewer opened", { ...nextStart });
    setStart(nextStart);
  }, []);

  const close = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    if (VIEWER_ENTRY_MARK in readHistoryState()) {
      window.history.back();
    } else {
      // Something replaced the viewer's entry, so there is nothing to step back from: close it directly.
      logger.warn("Post viewer closed without its history entry");
      setStart(null);
    }
  }, []);

  useEffect(() => {
    if (start === null) return undefined;
    function handlePopState(): void {
      logger.debug("Post viewer closed by the history going back");
      setStart(null);
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [start]);

  useEffect(() => {
    if (start === null) openerRef.current?.focus({ preventScroll: true });
  }, [start]);

  return { start, open, close };
}
