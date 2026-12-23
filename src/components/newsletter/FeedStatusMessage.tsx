/** The loading, error and empty messages of a newsletter feed, styled for the surface the feed sits on. */

import type { ReactElement } from "react";

/** "video": directly on the page's background video. "card": inside the white Home card. */
export type FeedSurface = "video" | "card";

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
const CARD_TEXT_CLASS = "my-auto py-4 text-center text-[15px] text-black/70";
/** Dark red: the lighter red used on the video is too faint on white glass. */
const CARD_ERROR_CLASS = "my-auto py-4 text-center text-[15px] text-red-700";

/** Two grey blocks standing in for posts while the first page loads. */
function PostPlaceholders(): ReactElement {
  return (
    <>
      <div
        aria-hidden="true"
        className="h-28 shrink-0 rounded-2xl bg-white/80 motion-safe:animate-pulse"
      />
      <div
        aria-hidden="true"
        className="h-28 shrink-0 rounded-2xl bg-white/80 motion-safe:animate-pulse"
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
          className={onCard ? "text-center text-[15px] text-black/70" : VIDEO_TEXT_CLASS}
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

  return <p className={onCard ? CARD_TEXT_CLASS : VIDEO_TEXT_CLASS}>No posts yet.</p>;
}
