/** Scroll position of the card row: centring a card, finding the card in focus, and whether all cards fit. */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";
import { flushSync } from "react-dom";

/** Space kept free beside the cards before the row counts as "everything fits" (see the design notes, 4.1). */
const FIT_MARGIN_PX = 32;
/** Moves smaller than this many pixels are not worth scrolling for. */
const MIN_SCROLL_DELTA_PX = 1;
const FIT_TOLERANCE_PX = 0.5;
/** A glide that has not produced any scrolling after this long is treated as over (nothing to scroll, or no motion). */
const GLIDE_START_TIMEOUT_MS = 300;
/** A glide is over once the row has stopped scrolling for this long. */
const GLIDE_IDLE_MS = 150;

/** Whether the user asked their system for less motion. */
function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface CardRowScroll {
  rowRef: RefObject<HTMLUListElement | null>;
  /** Index of the card nearest the middle of the row. */
  current: number;
  /** True when every card fits on screen: the group is centred, nothing scrolls, the arrows are hidden. */
  fits: boolean;
  /** Scroll so the card at `index` sits in the middle of the row. */
  centerOn: (index: number, smooth: boolean) => void;
  /** Mark a card as the one in focus without scrolling. */
  setCurrent: (index: number) => void;
}

/** The slots (`li`) of the row, as an array. */
function listSlots(row: HTMLUListElement): HTMLElement[] {
  return Array.from(row.children).filter(
    (child): child is HTMLElement => child instanceof HTMLElement,
  );
}

/** Horizontal distance from a slot's centre to the row's centre; works left-to-right and right-to-left. */
function distanceFromMiddle(slot: HTMLElement, row: HTMLUListElement): number {
  const slotBox = slot.getBoundingClientRect();
  const rowBox = row.getBoundingClientRect();
  return slotBox.left + slotBox.width / 2 - (rowBox.left + rowBox.width / 2);
}

/** Index of the slot whose centre is closest to the row's centre. */
function findNearestSlot(row: HTMLUListElement): number {
  let nearest = 0;
  let nearestDistance = Number.POSITIVE_INFINITY;
  listSlots(row).forEach((slot, index) => {
    const distance = Math.abs(distanceFromMiddle(slot, row));
    if (distance < nearestDistance) {
      nearest = index;
      nearestDistance = distance;
    }
  });
  return nearest;
}

/**
 * Turn the row's scroll snapping on or off.
 *
 * The slots use `scroll-snap-stop: always` so that one swipe moves exactly one card. Browsers apply
 * that to scrolling done in code too, so a jump over several cards (coming back to a card far along
 * the row, or sliding to Home from the last card) would stop at the first card it passes. While we
 * scroll the row ourselves, snapping is switched off with an inline style (a value that changes at
 * run time, which is what inline styles are for) and switched back on at the end.
 */
function setSnapEnabled(row: HTMLUListElement, enabled: boolean): void {
  row.style.scrollSnapType = enabled ? "" : "none";
}

/** Whether all slots, with their gaps and a little margin, fit inside the row's width. */
function allSlotsFit(row: HTMLUListElement): boolean {
  const slots = listSlots(row);
  const first = slots[0];
  if (!first) return true;
  const gap = Number.parseFloat(window.getComputedStyle(row).columnGap) || 0;
  const needed =
    slots.length * first.getBoundingClientRect().width + (slots.length - 1) * gap + FIT_MARGIN_PX;
  return needed <= row.clientWidth + FIT_TOLERANCE_PX;
}

/**
 * Manage the scroll position of the card row.
 *
 * The row opens centred on `initialIndex`. While the user scrolls, `current` follows the card nearest
 * the middle. While the row glides to a card on its own (arrows, keys, wheel), `current` is already
 * the destination and the scroll position is ignored until the row has stopped moving, so the card
 * in focus does not flicker back to the card the glide started from. When the row is resized (or a
 * phone turned) the same card is kept in the middle.
 *
 * @param initialIndex - The card to centre when the row first appears.
 * @returns The row's ref, the card in focus, the "all cards fit" flag and the centring function.
 */
export function useCardRowScroll(initialIndex: number): CardRowScroll {
  const rowRef = useRef<HTMLUListElement>(null);
  const [startIndex] = useState(initialIndex);
  const [current, setCurrentState] = useState(initialIndex);
  const [fits, setFits] = useState(false);
  const currentRef = useRef(initialIndex);
  const fitsRef = useRef(false);
  const widthRef = useRef(0);
  const isGlidingRef = useRef(false);
  const settleTimerRef = useRef(0);

  const setCurrent = useCallback((index: number) => {
    currentRef.current = index;
    setCurrentState(index);
  }, []);

  /** Make `current` match whichever card is nearest the middle right now. */
  const syncCurrentWithScroll = useCallback(() => {
    const row = rowRef.current;
    if (!row || fitsRef.current) return;
    const nearest = findNearestSlot(row);
    if (nearest !== currentRef.current) setCurrent(nearest);
  }, [setCurrent]);

  /** (Re)start the countdown to the end of a glide; it ends the glide, turns snapping back on and re-reads the scroll position. */
  const armGlideEnd = useCallback(
    (delayMs: number) => {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(() => {
        isGlidingRef.current = false;
        if (rowRef.current) setSnapEnabled(rowRef.current, true);
        syncCurrentWithScroll();
      }, delayMs);
    },
    [syncCurrentWithScroll],
  );

  const centerOn = useCallback(
    (index: number, smooth: boolean) => {
      const row = rowRef.current;
      const slot = row ? listSlots(row)[index] : undefined;
      if (!row || !slot) return;
      const delta = distanceFromMiddle(slot, row);
      if (Math.abs(delta) < MIN_SCROLL_DELTA_PX) return;

      // Snapping is off while we move the row ourselves (see setSnapEnabled); the card ends up centred,
      // which is itself a snap position, so turning it back on leaves the row where it is.
      const glide = smooth && !prefersReducedMotion();
      setSnapEnabled(row, false);
      if (glide) {
        isGlidingRef.current = true;
        armGlideEnd(GLIDE_START_TIMEOUT_MS);
      }
      row.scrollBy({ left: delta, top: 0, behavior: glide ? "smooth" : "auto" });
      if (!glide) setSnapEnabled(row, true);
    },
    [armGlideEnd],
  );

  // Open centred on the starting card before the first paint, so the row never visibly jumps.
  useLayoutEffect(() => {
    centerOn(startIndex, false);
  }, [centerOn, startIndex]);

  // Follow the user's own scrolling (swipe, trackpad): the card nearest the middle is the one in focus.
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    let frame = 0;

    function handleScroll(): void {
      if (isGlidingRef.current) {
        armGlideEnd(GLIDE_IDLE_MS);
        return;
      }
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        syncCurrentWithScroll();
      });
    }

    row.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      row.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(frame);
      window.clearTimeout(settleTimerRef.current);
    };
  }, [syncCurrentWithScroll, armGlideEnd]);

  // Re-measure when the row's size changes; if the width changed, keep the same card in the middle.
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;

    const observer = new ResizeObserver(() => {
      const nextFits = allSlotsFit(row);
      if (nextFits !== fitsRef.current) {
        fitsRef.current = nextFits;
        // Flushed at once: this runs just before the browser paints, so the centred layout of
        // "everything fits" appears in the first frame instead of one frame later.
        flushSync(() => setFits(nextFits));
      }
      if (row.clientWidth !== widthRef.current) {
        widthRef.current = row.clientWidth;
        centerOn(currentRef.current, false);
      }
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, [centerOn]);

  return { rowRef, current, fits, centerOn, setCurrent };
}
