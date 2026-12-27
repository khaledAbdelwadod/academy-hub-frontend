/** The pictures and videos of a post inside the viewer: one sideways row with arrows and a "2 / 4" counter. */

import type { ReactElement } from "react";

import type { PostMedia } from "../../../api/newsletterApi";
import { ChevronEndIcon, ChevronStartIcon } from "../../ui/DirectionIcons";
import { FadeInImage } from "../../ui/FadeInImage";
import { ROUND_ICON_BUTTON_CLASS } from "../../ui/roundIconButton";
import { useMediaCarousel } from "./useMediaCarousel";
import { BACKDROP_PROPS } from "./viewerLayout";

/**
 * The frame of the media. On a phone it is a block at the top of the post's scroll. From 1024 px wide
 * (`lg:`) it is the dark column on the start side, as tall as the screen; it takes the whole first column
 * of the viewer's grid, beside the panel.
 */
const MEDIA_FRAME_CLASS =
  "relative bg-black lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:min-h-0 lg:min-w-0";

/** The scrolling row: slides snap into place; the scrollbar is hidden (swipe, the arrows and the keys move it). */
const ROW_CLASS =
  "flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:h-full";

/** One slide is as wide as the row. The dark area around a contained picture counts as the background. */
const SLIDE_CLASS =
  "flex w-full shrink-0 snap-center snap-always items-center justify-center lg:h-full";

/**
 * A picture or a video, never cropped: on a phone it is the full width of the screen and at most three
 * quarters of its height; on a wide screen it is as large as the column allows.
 */
const VIDEO_CLASS = "max-h-[75dvh] w-full object-contain lg:h-full lg:max-h-full";

/**
 * A picture's box is fixed before the picture arrives, so the text under it does not jump: on a phone 4:5
 * (upright), as wide as the screen and at most three quarters of its height; on a wide screen the whole column.
 */
const PICTURE_FRAME_CLASS =
  "aspect-4/5 max-h-[75dvh] w-full lg:aspect-auto lg:h-full lg:max-h-full";

/**
 * The arrows are for a wider screen than a phone: below 640 px the member swipes (or uses the keys). They
 * sit over the black media, where the usual dark green focus ring is hard to see, so the ring is white
 * (`!` makes it win over the ring the shared button class sets).
 */
const ARROW_CLASS =
  `${ROUND_ICON_BUTTON_CLASS} absolute top-1/2 z-10 -translate-y-1/2 max-sm:hidden aria-disabled:opacity-40 ` +
  "focus-visible:outline-white!";

interface MediaSlideProps {
  item: PostMedia;
  /** Where this slide is in the row, counted from 1. */
  position: number;
  total: number;
  /** The slide the viewer opened on loads at once; the others load when they come near. */
  isStart: boolean;
}

/** One slide: a picture, or a video with its own controls. */
function MediaSlide({ item, position, total, isStart }: MediaSlideProps): ReactElement {
  return (
    <div
      {...BACKDROP_PROPS}
      role="group"
      aria-roledescription="slide"
      aria-label={`${position} of ${total}`}
      className={SLIDE_CLASS}
    >
      {item.media_type === "video" ? (
        <video src={item.file} controls playsInline preload="metadata" className={VIDEO_CLASS} />
      ) : (
        <FadeInImage
          src={item.file}
          alt=""
          isEager={isStart}
          frameClassName={PICTURE_FRAME_CLASS}
          placeholderClassName="bg-white/10"
          className="size-full object-contain"
        />
      )}
    </div>
  );
}

interface PostViewerMediaProps {
  /** The post's pictures and videos, in the order the API sends them. Never empty. */
  media: PostMedia[];
  /** The slide to start on, counted from 0. */
  startIndex: number;
}

/**
 * The media of a post. With several items they sit in one row that snaps from item to item (swipe on a
 * phone, trackpad, arrows from 640 px wide, Left and Right keys), with a counter at the bottom. The arrows
 * point toward the start and the end of the line, so they mirror in Arabic. At the first and last item the
 * arrow that has nowhere to go is dimmed but stays in place, so keyboard focus is never lost.
 *
 * @param props - The media and the item to start on.
 * @returns The media frame.
 */
export function PostViewerMedia({ media, startIndex }: PostViewerMediaProps): ReactElement {
  const { scrollerRef, index, goTo, handleScroll } = useMediaCarousel(media.length, startIndex);
  const hasSeveral = media.length > 1;

  return (
    <div {...BACKDROP_PROPS} className={MEDIA_FRAME_CLASS}>
      <div
        ref={scrollerRef}
        role="group"
        aria-roledescription="carousel"
        aria-label="Pictures and videos of the post"
        onScroll={handleScroll}
        className={ROW_CLASS}
      >
        {media.map((item, itemIndex) => (
          <MediaSlide
            key={item.id}
            item={item}
            position={itemIndex + 1}
            total={media.length}
            isStart={itemIndex === startIndex}
          />
        ))}
      </div>

      {hasSeveral && (
        <>
          <button
            type="button"
            aria-label="Previous picture"
            aria-disabled={index === 0}
            onClick={() => goTo(index - 1)}
            className={`${ARROW_CLASS} start-3`}
          >
            <ChevronStartIcon />
          </button>
          <button
            type="button"
            aria-label="Next picture"
            aria-disabled={index === media.length - 1}
            onClick={() => goTo(index + 1)}
            className={`${ARROW_CLASS} end-3`}
          >
            <ChevronEndIcon />
          </button>
          <p
            role="status"
            className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-black/60 px-3 py-1 text-xs text-white"
          >
            <span aria-hidden="true">
              {index + 1} / {media.length}
            </span>
            <span className="sr-only">
              Item {index + 1} of {media.length}
            </span>
          </p>
        </>
      )}
    </div>
  );
}
