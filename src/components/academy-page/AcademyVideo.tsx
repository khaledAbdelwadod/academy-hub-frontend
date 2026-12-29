/** An academy's video in a 16:9 box: silent, repeating, with a pause button. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import { logger } from "../../utils/logger";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * The video. It starts paused when the device asks for less motion.
 *
 * @param props - The video's address.
 * @returns The box with the video and its button.
 */
export function AcademyVideo({ src }: { src: string }): ReactElement {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(() => !window.matchMedia(REDUCED_MOTION_QUERY).matches);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!isPlaying) {
      video.pause();
      return;
    }
    video.play().catch((error: unknown) => {
      // A browser may refuse to start on its own; the button then offers to play.
      if (error instanceof DOMException && error.name === "AbortError") return;
      logger.warn("The academy video did not start", { error: String(error) });
      setIsPlaying(false);
    });
    // `src` too: a new address stops the video, so it must be started again.
  }, [isPlaying, src]);

  return (
    <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-[22px] border border-white/15 bg-black">
      <video ref={videoRef} src={src} muted loop playsInline preload="metadata" className="size-full object-cover" />
      <button
        type="button"
        aria-label={isPlaying ? "Pause video" : "Play video"}
        onClick={() => setIsPlaying((current) => !current)}
        className={`absolute bottom-2 end-2 flex size-11 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 ${DARK_FOCUS_RING_CLASS}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-5" aria-hidden="true">
          {isPlaying ? <path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" /> : <path d="M6 4l11 6-11 6z" />}
        </svg>
      </button>
    </div>
  );
}
