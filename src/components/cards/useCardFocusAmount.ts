/** Tells each card of the row how close it is to the middle, so its size can follow the scroll. */

import { useEffect, useLayoutEffect } from "react";
import type { RefObject } from "react";

import { distanceFromMiddle, listSlots } from "./rowGeometry";

/** The CSS variable written on every slot; `index.css` turns it into the card's size. */
const FOCUS_AMOUNT_PROPERTY = "--card-focus";
/** Decimals kept in the written value: enough for a smooth size change, short enough to stay cheap. */
const FOCUS_AMOUNT_DIGITS = 3;

/**
 * Write `--card-focus` on every slot: 1 when the card is exactly in the middle of the row, falling
 * evenly to 0 when it is one card away (or further).
 *
 * The distance of one card is measured between the first two slots, so it follows the screen size
 * without a number of its own. All positions are read first and all values written afterwards, so the
 * browser does not have to measure the row again between two cards.
 */
function writeFocusAmounts(row: HTMLUListElement): void {
  const measured = listSlots(row).map((slot) => ({
    slot,
    distance: distanceFromMiddle(slot, row),
  }));
  const [first, second] = measured;
  if (!first || !second) return;

  const oneCardApart = Math.abs(second.distance - first.distance);
  if (oneCardApart === 0) return;

  measured.forEach(({ slot, distance }) => {
    const amount = Math.max(0, 1 - Math.abs(distance) / oneCardApart);
    slot.style.setProperty(FOCUS_AMOUNT_PROPERTY, amount.toFixed(FOCUS_AMOUNT_DIGITS));
  });
}

/**
 * Keep every card's `--card-focus` in step with the row's scroll position, so the card arriving in
 * the middle grows and the card leaving shrinks while the row moves (see `index.css`).
 *
 * It is driven by the scroll position, once per frame (`requestAnimationFrame`), so it behaves the
 * same in every browser and does not depend on CSS scroll-driven animations. The values are also
 * written before the first paint, so the row never shows a frame with the wrong sizes. When the
 * system asks for reduced motion the stylesheet ignores the values and switches sizes on the card in
 * focus (`data-current`) instead.
 *
 * @param rowRef - The scrolling row whose children are the card slots.
 */
export function useCardFocusAmount(rowRef: RefObject<HTMLUListElement | null>): void {
  useLayoutEffect(() => {
    if (rowRef.current) writeFocusAmounts(rowRef.current);
  }, [rowRef]);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    let frame = 0;

    function handleScroll(): void {
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (row) writeFocusAmounts(row);
      });
    }

    row.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      row.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [rowRef]);
}
