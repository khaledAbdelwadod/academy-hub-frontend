/** Bringing the comments to the member: scrolling to them on a phone, focusing the comment box on a wide screen. */

import { useCallback, useEffect } from "react";
import type { RefObject } from "react";

import { isWideViewer } from "./viewerLayout";

/**
 * Get the action that brings the comments forward, and run it once when the viewer opens if wanted.
 *
 * On a phone the whole post is one scroll, so the comments section is scrolled to the top of it. On a wide
 * screen the comments already have their own scrolling panel, so the comment box gets keyboard focus
 * (without scrolling the page). Focus is not moved on a phone because that would open the keyboard.
 *
 * @param commentsRef - The comments section.
 * @param inputRef - The comment box's text field.
 * @param revealOnOpen - Whether to run the action right away (the viewer was opened from the comments button).
 * @returns The action, for the comments button inside the viewer.
 */
export function useRevealComments(
  commentsRef: RefObject<HTMLElement | null>,
  inputRef: RefObject<HTMLInputElement | null>,
  revealOnOpen: boolean,
): () => void {
  const reveal = useCallback(() => {
    if (isWideViewer()) {
      inputRef.current?.focus({ preventScroll: true });
    } else {
      commentsRef.current?.scrollIntoView({ block: "start" });
    }
  }, [commentsRef, inputRef]);

  useEffect(() => {
    if (revealOnOpen) reveal();
  }, [revealOnOpen, reveal]);

  return reveal;
}
