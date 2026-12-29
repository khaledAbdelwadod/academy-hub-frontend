/** The end of a card list: loads the next page as it comes near, with a retry if that fails. */

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";

import { SmallButton } from "../ui/SmallButton";
import { DARK_ERROR_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";

/** How far below the screen the end of the list may be when the next page is asked for. */
const PRELOAD_MARGIN = "400px";

interface LoadMoreProps {
  /** What is listed, plural and lower case. */
  noun: string;
  hasFailed: boolean;
  /** Replaces the usual line of a failure. */
  errorMessage?: string | undefined;
  onLoadMore: () => void;
}

/**
 * Ask for the next page when this element approaches the visible part of the page. Mount it only while
 * there is a next page.
 *
 * @param props - What is listed, whether the last attempt failed (and why), and how to load.
 * @returns The marker with a loading line, or the error with "Try again".
 */
export function LoadMore({ noun, hasFailed, errorMessage, onLoadMore }: LoadMoreProps): ReactElement {
  const markerRef = useRef<HTMLDivElement>(null);

  // `onLoadMore` changes after every page, which observes again: a marker still on screen loads the next one.
  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || hasFailed) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) onLoadMore();
      },
      // The page scrolls inside `<main>`, so the margin must be measured from it, not from the window.
      { root: marker.closest("main"), rootMargin: PRELOAD_MARGIN },
    );
    observer.observe(marker);
    return () => observer.disconnect();
  }, [hasFailed, onLoadMore]);

  if (hasFailed) {
    return (
      <div role="alert" className={`flex flex-col items-center gap-2 ${DARK_ERROR_CLASS}`}>
        <p>{errorMessage ?? `Could not load more ${noun}.`}</p>
        <SmallButton variant="dark" onClick={onLoadMore}>
          Try again
        </SmallButton>
      </div>
    );
  }

  return (
    <div ref={markerRef} className={`py-2 text-center text-sm ${DARK_MUTED_TEXT_CLASS}`}>
      Loading more {noun}…
    </div>
  );
}
