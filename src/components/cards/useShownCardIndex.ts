/** Which card is most in view while the row moves, for the top bar's title and the rail's highlight. */

import { useEffect, useState } from "react";
import type { RefObject } from "react";

/**
 * Follow the card that is more than half in view, while the row is still moving (decision 0038).
 *
 * Every slot is exactly as wide as the row, so the card's index is the scrolled distance divided by that
 * width, rounded; no slot is measured. Right-to-left rows count `scrollLeft` downwards from 0 (it is
 * negative), hence the absolute value. The work runs at most once per frame, and React re-renders only
 * when the index changes.
 *
 * @param rowRef - The scrolling row.
 * @param initialIndex - The card the row opens on.
 * @returns The index of the card most in view.
 */
export function useShownCardIndex(
  rowRef: RefObject<HTMLUListElement | null>,
  initialIndex: number,
): number {
  const [shownIndex, setShownIndex] = useState(initialIndex);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    let frame = 0;

    function update(): void {
      frame = 0;
      if (!row || row.clientWidth === 0) return;
      const nearest = Math.round(Math.abs(row.scrollLeft) / row.clientWidth);
      // React skips the re-render when the value is the one it already has.
      setShownIndex(Math.min(nearest, row.children.length - 1));
    }

    function handleScroll(): void {
      if (frame === 0) frame = window.requestAnimationFrame(update);
    }

    row.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      row.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [rowRef]);

  return shownIndex;
}
