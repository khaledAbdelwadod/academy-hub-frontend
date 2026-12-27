/** An uploaded picture: a soft dark placeholder until it arrives, then a short fade-in (decision 0039). */

import { useState } from "react";
import type { ImgHTMLAttributes, ReactElement } from "react";

const FADE_CLASS = "duration-300 motion-reduce:transition-none";

interface FadeInImageProps extends Omit<
  ImgHTMLAttributes<HTMLImageElement>,
  "loading" | "decoding" | "onLoad" | "onError"
> {
  src: string;
  alt: string;
  /** Size and shape of the frame. It must not depend on the picture, so nothing jumps when it arrives. */
  frameClassName: string;
  /** The frame's colour until the picture arrives. */
  placeholderClassName?: string;
  /** True for a picture on the first screen; the others are requested only when they come near. */
  isEager?: boolean;
}

/**
 * The picture inside a frame that holds its place. A picture that fails to load is shown too, so the
 * browser's broken-picture mark and the `alt` text are not hidden.
 *
 * @param props - The picture, its frame, the placeholder colour, whether to load at once, and any `<img>` attributes.
 * @returns The frame with the picture.
 */
export function FadeInImage({
  frameClassName,
  placeholderClassName = "bg-black/30",
  isEager = false,
  className = "",
  ...imageProps
}: FadeInImageProps): ReactElement {
  const [isSettled, setIsSettled] = useState(false);
  const settle = (): void => setIsSettled(true);

  return (
    <span
      className={`block transition-colors ${FADE_CLASS} ${frameClassName} ${isSettled ? "" : placeholderClassName}`}
    >
      <img
        {...imageProps}
        loading={isEager ? "eager" : "lazy"}
        decoding="async"
        onLoad={settle}
        onError={settle}
        className={`transition-opacity ${FADE_CLASS} ${isSettled ? "opacity-100" : "opacity-0"} ${className}`}
      />
    </span>
  );
}
