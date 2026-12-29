/** An academy's video in the list: silent and repeating, playing only while it is on screen. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { logger } from "../../utils/logger";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
/** How much of the video must be in view for it to play. */
const VISIBLE_SHARE = 0.25;

/**
 * The video. It is decoration inside the card's link, so it has no controls and no sound. When the device
 * asks for less motion it never starts, and only its first frame is asked for.
 *
 * @param props - The video's address.
 * @returns The 16:9 video.
 */
export function DirectoryVideo({ src }: { src: string }): ReactElement {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStill] = useState(() => window.matchMedia(REDUCED_MOTION_QUERY).matches);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || isStill) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        // The last entry is the newest state when several arrive together.
        const entry = entries[entries.length - 1];
        if (!entry) return;
        if (!entry.isIntersecting || entry.intersectionRatio < VISIBLE_SHARE) {
          video.pause();
          return;
        }
        video.play().catch((error: unknown) => {
          // Scrolling away before it started, or a browser that refuses (e.g. power saving).
          logger.debug("A list video did not start", { error: String(error) });
        });
      },
      { threshold: [0, VISIBLE_SHARE] },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [isStill, src]);

  return (
    <video
      ref={videoRef}
      src={src}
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
