/**
 * The sideways row of a post's pictures and videos in the viewer, built on CSS scroll snap: the row is an
 * ordinary horizontal scroller whose slides snap into place, so a swipe or a trackpad scroll moves it
 * natively. This hook adds what CSS cannot: which slide is showing, going to a slide by button or key, and
 * keeping the slide in place when the width changes.
 */

import { useEffect, useEffectEvent, useRef, useState } from "react";
import type { RefObject } from "react";

import { isMediaTarget, isTextEntryTarget } from "../../../utils/keyboardGuards";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** What the viewer's media row needs from this hook. */
export interface MediaCarousel {
  /** Goes on the scrolling row. */
  scrollerRef: RefObject<HTMLDivElement | null>;
  /** The slide showing, counted from 0. */
  index: number;
  /** Scroll smoothly to a slide (clamped to the first and last). */
  goTo: (index: number) => void;
  /** Goes on the row's `onScroll`: it keeps `index` in step with the scroll position. */
  handleScroll: () => void;
}

/** 1 in a left-to-right row, -1 in a right-to-left one (where `scrollLeft` counts down from 0). */
function readDirectionSign(scroller: HTMLElement): 1 | -1 {
  return window.getComputedStyle(scroller).direction === "rtl" ? -1 : 1;
}

/** The `scrollLeft` that puts a slide in view: every slide is exactly as wide as the row. */
function positionOf(scroller: HTMLElement, slideIndex: number): number {
  return readDirectionSign(scroller) * slideIndex * scroller.clientWidth;
}

/**
 * Drive the media row.
 *
 * - The row starts on `startIndex`, and goes back to the slide showing whenever its width changes (the
 *   first layout, a rotation, a resize), so it never rests between two slides.
 * - Left and Right move one slide (mirrored in Arabic) unless the key was already handled (the reaction
 *   bar uses them), or the member is typing or using a video's own controls.
 * - A video that is no longer showing is paused.
 *
 * @param count - How many slides the row has.
 * @param startIndex - The slide to start on.
 * @returns The ref and handler for the row, and the slide showing.
 */
export function useMediaCarousel(count: number, startIndex: number): MediaCarousel {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(startIndex);

  const realign = useEffectEvent((): void => {
    const scroller = scrollerRef.current;
    if (scroller) scroller.scrollLeft = positionOf(scroller, index);
  });

  function goTo(target: number): void {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const slide = Math.min(count - 1, Math.max(0, target));
    const behavior = window.matchMedia(REDUCED_MOTION_QUERY).matches ? "auto" : "smooth";
    scroller.scrollTo({ left: positionOf(scroller, slide), behavior });
  }

  function handleScroll(): void {
    const scroller = scrollerRef.current;
    if (!scroller || scroller.clientWidth === 0) return;
    const nearest = Math.round(Math.abs(scroller.scrollLeft) / scroller.clientWidth);
    setIndex(Math.min(count - 1, Math.max(0, nearest)));
  }

  const move = useEffectEvent((step: 1 | -1): void => goTo(index + step));

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const observer = new ResizeObserver(() => realign());
    observer.observe(scroller);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (count < 2) return undefined;

    function handleKeyDown(event: KeyboardEvent): void {
      const scroller = scrollerRef.current;
      if (!scroller || event.defaultPrevented) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isTextEntryTarget(event.target) || isMediaTarget(event.target)) return;

      event.preventDefault();
      const isLeftToRight = readDirectionSign(scroller) === 1;
      move((event.key === "ArrowRight") === isLeftToRight ? 1 : -1);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [count]);

  useEffect(() => {
    const slides = scrollerRef.current?.children;
    if (!slides) return;
    Array.from(slides).forEach((slide, slideIndex) => {
      if (slideIndex !== index) slide.querySelector("video")?.pause();
    });
  }, [index]);

  return { scrollerRef, index, goTo, handleScroll };
}
