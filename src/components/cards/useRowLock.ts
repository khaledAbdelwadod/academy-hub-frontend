/** Holds the card row on one card while that card shows an inner view (the Account forms). */

import { useLayoutEffect } from "react";
import type { RefObject } from "react";

interface RowLock {
  rowRef: RefObject<HTMLUListElement | null>;
  /** The card to hold the row on, or null when the row is free. */
  lockedIndex: number | null;
  centerOn: (index: number, smooth: boolean) => void;
  setCurrent: (index: number) => void;
}

/**
 * Keep the row on the locked card (decision 0038).
 *
 * The row's own `overflow-x-hidden` stops swipes and trackpads, but code can still scroll it (focus moving,
 * `scrollIntoView`, a resize), so any scroll is put straight back. The row is also brought to the card when
 * the lock starts, which covers the browser bringing the inner view back while another card is in view.
 *
 * @param lock - The row, the card to hold it on, and how to move to a card.
 */
export function useRowLock({ rowRef, lockedIndex, centerOn, setCurrent }: RowLock): void {
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row || lockedIndex === null) return undefined;
    const index = lockedIndex;

    // Does nothing when the card is already centred, so it cannot feed itself scroll events.
    function holdCard(): void {
      centerOn(index, false);
    }

    holdCard();
    setCurrent(index);
    row.addEventListener("scroll", holdCard, { passive: true });
    return () => row.removeEventListener("scroll", holdCard);
  }, [rowRef, lockedIndex, centerOn, setCurrent]);
}
