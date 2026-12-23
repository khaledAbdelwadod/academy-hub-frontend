/** Scroll position of the card row: centring a card and finding the card in focus. */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { RefObject } from "react";

import { distanceFromMiddle, listSlots } from "./rowGeometry";

/** Moves smaller than this many pixels are not worth scrolling for. */
const MIN_SCROLL_DELTA_PX = 1;
/** A glide that has not produced any scrolling after this long is treated as over (nothing to scroll, or no motion). */
const GLIDE_START_TIMEOUT_MS = 300;
/** The row has come to rest once it has stopped scrolling for this long and no finger is on it. */
const SETTLE_IDLE_MS = 150;

/** Whether the user asked their system for less motion. */
function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

interface CardRowScroll {
  rowRef: RefObject<HTMLUListElement | null>;
  /**
   * Index of the card the row is at or heading to. It moves at once when an arrow or key is used, and
   * follows a swipe once the row has come to rest. Used for stepping from card to card.
   */
  current: number;
  /**
   * Index of the card in focus: the one the row has come to rest on. Only this card is drawn at full
   * size, so nothing changes size while the row (or a finger on it) is still moving.
   */
  focusedIndex: number;
  /** Scroll so the card at `index` sits in the middle of the row. */
  centerOn: (index: number, smooth: boolean) => void;
  /** Set the card the row is heading to, without scrolling. */
  setCurrent: (index: number) => void;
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

/**
 * Manage the scroll position of the card row.
 *
 * The row opens centred on `initialIndex`. The card in focus (`focusedIndex`) changes only when the row
 * has come to rest: after a swipe or an arrow/key glide, once scrolling has stopped for a moment and no
 * finger is on the row. Nothing is measured while the row moves (each scroll event only restarts one
 * timer), so the slide costs the page nothing. `current` is the exception: an arrow or a key sets it at
 * once, so quick presses keep stepping from the card they are heading to. When the row is resized (or a
 * phone turned) the same card is kept in the middle.
 *
 * @param initialIndex - The card to centre when the row first appears.
 * @returns The row's ref, the card heading to the middle, the card in focus and the centring functions.
 */
export function useCardRowScroll(initialIndex: number): CardRowScroll {
  const rowRef = useRef<HTMLUListElement>(null);
  const [startIndex] = useState(initialIndex);
  const [current, setCurrentState] = useState(initialIndex);
  const [focusedIndex, setFocusedIndex] = useState(initialIndex);
  const currentRef = useRef(initialIndex);
  const widthRef = useRef(0);
  const isTouchingRef = useRef(false);
  const settleTimerRef = useRef(0);

  const setCurrent = useCallback((index: number) => {
    currentRef.current = index;
    setCurrentState(index);
  }, []);

  /** The row has come to rest: turn snapping back on and make the card nearest the middle the card in focus. */
  const settle = useCallback(() => {
    const row = rowRef.current;
    if (!row || isTouchingRef.current) return;
    setSnapEnabled(row, true);
    const nearest = findNearestSlot(row);
    setCurrent(nearest);
    setFocusedIndex(nearest);
  }, [setCurrent]);

  /** (Re)start the countdown to the row coming to rest; every scroll event restarts it. */
  const armSettle = useCallback(
    (delayMs: number) => {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(settle, delayMs);
    },
    [settle],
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
      if (glide) armSettle(GLIDE_START_TIMEOUT_MS);
      row.scrollBy({ left: delta, top: 0, behavior: glide ? "smooth" : "auto" });
      // An instant move is at rest at once; its scroll event then lets `settle` mark the card in focus.
      if (!glide) setSnapEnabled(row, true);
    },
    [armSettle],
  );

  // Open centred on the starting card before the first paint, so the row never visibly jumps.
  useLayoutEffect(() => {
    centerOn(startIndex, false);
  }, [centerOn, startIndex]);

  // Notice the row coming to rest, whoever moved it (swipe, arrow, key, focus moving into a card).
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;

    function handleScroll(): void {
      armSettle(SETTLE_IDLE_MS);
    }

    // A finger held still in the middle of a swipe is not rest: wait until every finger has left.
    function handleTouch(event: TouchEvent): void {
      isTouchingRef.current = event.touches.length > 0;
      if (!isTouchingRef.current) armSettle(SETTLE_IDLE_MS);
    }

    row.addEventListener("scroll", handleScroll, { passive: true });
    row.addEventListener("touchstart", handleTouch, { passive: true });
    row.addEventListener("touchend", handleTouch, { passive: true });
    row.addEventListener("touchcancel", handleTouch, { passive: true });
    return () => {
      row.removeEventListener("scroll", handleScroll);
      row.removeEventListener("touchstart", handleTouch);
      row.removeEventListener("touchend", handleTouch);
      row.removeEventListener("touchcancel", handleTouch);
      window.clearTimeout(settleTimerRef.current);
    };
  }, [armSettle]);

  // Re-measure when the row's size changes; if the width changed, keep the same card in the middle.
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;

    const observer = new ResizeObserver(() => {
      if (row.clientWidth === widthRef.current) return;
      widthRef.current = row.clientWidth;
      centerOn(currentRef.current, false);
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, [centerOn]);

  return { rowRef, current, focusedIndex, centerOn, setCurrent };
}
