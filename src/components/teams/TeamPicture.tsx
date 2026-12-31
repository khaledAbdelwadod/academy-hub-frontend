/** A team's picture in its frame, or a team icon when it has none: on its card and in the form. */

import type { ReactElement } from "react";

import { PageCardIcon } from "../cards/pageCardIcons";
import { FadeInImage } from "../ui/FadeInImage";

interface TeamPictureProps {
  image: string | null;
  /** True for a picture on the first screen. */
  isEager?: boolean;
  className?: string;
}

/**
 * A 16:9 frame that the picture covers, cropped. It takes no clicks, so on a card the link over the card
 * gets them.
 *
 * @param props - The picture's address (or null), whether to load it at once, and extra classes.
 * @returns The frame.
 */
export function TeamPicture({
  image,
  isEager = false,
  className = "",
}: TeamPictureProps): ReactElement {
  return (
    <span
      className={`pointer-events-none relative flex aspect-video w-full shrink-0 items-center justify-center overflow-hidden bg-black/40 ${className}`}
    >
      {image ? (
        // The team's name is written beside the picture, so the picture needs no text of its own.
        <FadeInImage
          key={image}
          src={image}
          alt=""
          isEager={isEager}
          frameClassName="absolute inset-0"
          className="size-full object-cover"
        />
      ) : (
        <PageCardIcon id="teams" className="size-14 text-white/60" />
      )}
    </span>
  );
}
