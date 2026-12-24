/** The loading, error and empty messages of a newsletter feed, styled for the surface the feed sits on. */

import type { ReactElement } from "react";

import { DARK_ERROR_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import type { FeedSurface } from "./feedSurface";

type FeedStatus = "loading" | "error" | "empty";

interface FeedStatusMessageProps {
  surface: FeedSurface;
  status: FeedStatus;
  /** The error text; only used when `status` is "error". */
  message?: string;
}

const VIDEO_TEXT_CLASS = "text-center text-sm text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]";
const VIDEO_ERROR_CLASS =
  "text-center text-sm text-red-400 [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]";
/** Grey text on the dark card. */
const CARD_LOADING_CLASS = `text-center text-[15px] ${DARK_MUTED_TEXT_CLASS}`;
const CARD_EMPTY_CLASS = `my-auto py-4 ${CARD_LOADING_CLASS}`;
/** A coral-tinted panel with white text: coral or red text on its own is too dim on dark. */
const CARD_ERROR_CLASS = `my-auto text-[15px] ${DARK_ERROR_CLASS}`;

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
 * @param props - The surface the feed sits on, which status to show, and the error text.
 * @returns The message (with placeholders while loading on a card).
 */
export function FeedStatusMessage({
  surface,
  status,
  message,
}: FeedStatusMessageProps): ReactElement {
  const onCard = surface === "card";

  if (status === "loading") {
    return (
      <>
        <p
          role="status"
          className={onCard ? CARD_LOADING_CLASS : VIDEO_TEXT_CLASS}
        >
          Loading…
        </p>
        {onCard && <PostPlaceholders />}
      </>
    );
  }

  if (status === "error") {
    return (
      <p role="alert" className={onCard ? CARD_ERROR_CLASS : VIDEO_ERROR_CLASS}>
        {message}
      </p>
    );
  }

  return <p className={onCard ? CARD_EMPTY_CLASS : VIDEO_TEXT_CLASS}>No posts yet.</p>;
}
