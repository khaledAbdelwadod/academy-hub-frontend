/** The pictures of a post in the feed: one large picture, or a grid of small ones. Pressing one opens the viewer. */

import type { ReactElement } from "react";

import type { PostMedia } from "../../api/newsletterApi";

const OPEN_BUTTON_CLASS =
  "block w-full cursor-zoom-in rounded-lg focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pine";

interface PostImageGalleryProps {
  /** The post's pictures (not its videos). Never empty. */
  images: PostMedia[];
  /** Called with the picture that was pressed and the button, which gets focus back when the viewer closes. */
  onOpen: (image: PostMedia, opener: HTMLButtonElement) => void;
}

/**
 * The picture or pictures under a post's text. Each picture is a button, so a keyboard can open it too;
 * its name says which picture it is.
 *
 * @param props - The pictures and what to do when one is pressed.
 * @returns The picture, or the grid of pictures.
 */
export function PostImageGallery({ images, onOpen }: PostImageGalleryProps): ReactElement {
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
          <img
            src={image.file}
            alt=""
            className={
              isSingle
                ? "max-h-[480px] w-full rounded-xl border border-mint/50 object-cover"
                : "aspect-square w-full rounded-lg object-cover"
            }
          />
        </button>
      ))}
    </div>
  );
}
