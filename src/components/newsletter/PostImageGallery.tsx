/** The pictures of a post in a feed: one large picture, or a grid of small ones. Pressing one opens the viewer. */

import type { ReactElement } from "react";

import type { PostMedia } from "../../api/newsletterApi";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { FadeInImage } from "../ui/FadeInImage";

const OPEN_BUTTON_CLASS = `block w-full cursor-zoom-in rounded-lg ${DARK_FOCUS_RING_CLASS}`;
/** A picture is never cut or distorted: it is centred whole, and the dark background fills what it does not cover. */
const WHOLE_PICTURE_CLASS = "w-full bg-black/30 object-contain";
/**
 * The only picture of a post: at its own shape, up to 360 px high on phones, 480 px from 640 px wide, and
 * 70 % of the screen height from `lg`, so a square poster with text stays readable on a laptop.
 */
const SINGLE_PICTURE_CLASS = `max-h-[360px] sm:max-h-[480px] lg:max-h-[70vh] ${WHOLE_PICTURE_CLASS}`;
/**
 * The API sends no picture sizes, so until the only picture arrives its placeholder holds a modest height,
 * released once the picture is there.
 */
const SINGLE_PLACEHOLDER_CLASS = "min-h-[200px] bg-black/30";
const GRID_FRAME_CLASS = "aspect-square w-full rounded-lg";

interface PostImageGalleryProps {
  /** The post's pictures (not its videos). Never empty. */
  images: PostMedia[];
  /** True for the first post of the feed, whose pictures load at once. */
  isEager: boolean;
  /** Called with the picture that was pressed and the button, which gets focus back when the viewer closes. */
  onOpen: (image: PostMedia, opener: HTMLButtonElement) => void;
}

/**
 * The picture or pictures under a post's text. Each picture is a button, so a keyboard can open it too;
 * its name says which picture it is.
 *
 * @param props - The pictures, whether to load them at once, and what to do when one is pressed.
 * @returns The picture, or the grid of pictures.
 */
export function PostImageGallery({ images, isEager, onOpen }: PostImageGalleryProps): ReactElement {
  const isSingle = images.length === 1;

  return (
    <div
      className={isSingle ? "mt-3" : "mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4"}
    >
      {images.map((image, position) => (
        <button
          key={image.id}
          type="button"
          aria-label={
            isSingle ? "View picture" : `View picture ${position + 1} of ${images.length}`
          }
          onClick={(event) => onOpen(image, event.currentTarget)}
          className={OPEN_BUTTON_CLASS}
        >
          <FadeInImage
            src={image.file}
            alt=""
            isEager={isEager}
            frameClassName={isSingle ? "w-full rounded-xl" : GRID_FRAME_CLASS}
            placeholderClassName={isSingle ? SINGLE_PLACEHOLDER_CLASS : undefined}
            className={
              isSingle
                ? `rounded-xl border border-mint/50 ${SINGLE_PICTURE_CLASS}`
                : `size-full rounded-lg ${WHOLE_PICTURE_CLASS}`
            }
          />
        </button>
      ))}
    </div>
  );
}
