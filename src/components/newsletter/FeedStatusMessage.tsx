/** The loading, error and empty messages of a newsletter feed, in the dark design. */

import type { ReactElement } from "react";

import { DARK_ERROR_CLASS, DARK_GLASS_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";

type FeedStatus = "loading" | "error" | "empty";

interface FeedStatusMessageProps {
  status: FeedStatus;
  /** True when the feed sits directly on the grass background, so text needs a glass box of its own. */
  isOnBackdrop?: boolean;
  /** The error text; only used when `status` is "error". */
  message?: string;
}

/** Grey text on the dark card. */
const CARD_LOADING_CLASS = `text-center text-[15px] ${DARK_MUTED_TEXT_CLASS}`;
const CARD_EMPTY_CLASS = `my-auto py-4 ${CARD_LOADING_CLASS}`;
const BACKDROP_TEXT_CLASS = `rounded-[22px] px-4 py-8 text-center text-[15px] text-white ${DARK_GLASS_CLASS}`;
/** A coral-tinted panel with white text: coral or red text on its own is too dim on dark. */
const ERROR_CLASS = `my-auto text-[15px] ${DARK_ERROR_CLASS}`;

/** Two dark grey blocks standing in for posts while the first page loads. */
function PostPlaceholders(): ReactElement {
  return (
    <>
      <div
        aria-hidden="true"
        className="h-28 shrink-0 rounded-2xl bg-white/10 motion-safe:animate-pulse"
      />
      <div
        aria-hidden="true"
        className="h-28 shrink-0 rounded-2xl bg-white/10 motion-safe:animate-pulse"
      />
    </>
  );
}

/**
 * One status message of a feed.
 *
 * @param props - Which status to show, what the feed sits on, and the error text.
 * @returns The message (with placeholders while loading).
 */
export function FeedStatusMessage({
  status,
  isOnBackdrop = false,
  message,
}: FeedStatusMessageProps): ReactElement {
  if (status === "loading") {
    return (
      <>
        <p role="status" className={isOnBackdrop ? "sr-only" : CARD_LOADING_CLASS}>
          Loading…
        </p>
        <PostPlaceholders />
      </>
    );
  }

  if (status === "error") {
    return (
      <p role="alert" className={ERROR_CLASS}>
        {message}
      </p>
    );
  }

  return <p className={isOnBackdrop ? BACKDROP_TEXT_CLASS : CARD_EMPTY_CLASS}>No posts yet.</p>;
}
