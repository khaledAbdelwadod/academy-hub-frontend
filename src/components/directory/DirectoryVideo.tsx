/** An academy's video in the list: silent and repeating, playing only while it is on screen. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { useIsOnScreen } from "../../hooks/useIsOnScreen";
import { logger } from "../../utils/logger";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** Added to the address of a video that stays still, so that iOS paints its first frame, not a black box. */
const FIRST_FRAME_FRAGMENT = "#t=0.001";

/**
 * The video. It is decoration inside the card's link, so it has no controls and no sound. When the device
 * asks for less motion it never starts; then, and when the browser refuses to start it, only its first
 * frame is asked for.
 *
 * @param props - The video's address.
 * @returns The 16:9 video.
 */
export function DirectoryVideo({ src }: { src: string }): ReactElement {
  const videoRef = useRef<HTMLVideoElement>(null);
  const isOnScreen = useIsOnScreen(videoRef);
  const [prefersStill] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);
  const [isRefused, setIsRefused] = useState(false);
  const isStill = prefersStill || isRefused;

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersStill) return;
    if (!isOnScreen) {
      video.pause();
      return;
    }
    video.play().catch((error: unknown) => {
      // Not a refusal when it was only scrolled away before it started.
      logger.debug("A list video did not start", { error: String(error) });
      if (error instanceof DOMException && error.name === "NotAllowedError") setIsRefused(true);
    });
  }, [isOnScreen, prefersStill, src]);

  return (
    <video
      ref={videoRef}
      src={isStill ? `${src}${FIRST_FRAME_FRAGMENT}` : src}
      muted
      loop
      playsInline
      // Nothing is fetched for a video that has not been played.
      preload={isStill ? "metadata" : "none"}
      tabIndex={-1}
      aria-hidden="true"
      className="aspect-video w-full shrink-0 rounded-xl bg-black object-cover"
    />
  );
}
