/** Left/Right arrow keys move along the card row (swapped in right-to-left languages). */

import { useEffect, useEffectEvent } from "react";
import type { RefObject } from "react";

import { hasOpenDialog, isMediaTarget, isTextEntryTarget } from "../../utils/keyboardGuards";

/** What the key handler needs to tell the row to do. */
export interface RowKeyMove {
  /** The card to move to, as an offset from the card the key was pressed on: +1 next, -1 previous. */
  direction: 1 | -1;
  /** The slot index the key was pressed inside, or null when focus was elsewhere (e.g. on the page body). */
  fromIndex: number | null;
}

/** Index of the slot (a direct child of the row) that contains `target`, or null. */
function findSlotIndex(row: HTMLElement, target: EventTarget | null): number | null {
  if (!(target instanceof Node) || !row.contains(target)) return null;
  const index = Array.from(row.children).findIndex((slot) => slot.contains(target));
  return index === -1 ? null : index;
}

/**
 * Listen for the Left and Right arrow keys while the card row is on screen.
 *
 * The keys only count when focus is inside one of the regions (the cards with the side arrows, the rail) or
 * nowhere in particular (on the page body). They are left alone while the user types, plays a video, or has
 * a window open.
 *
 * @param regionRefs - The elements the keys count inside: the row with its arrow buttons, and the rail.
 * @param rowRef - The row itself, whose children are the card slots.
 * @param onMove - Called with the direction to move and where the key was pressed.
 */
export function useRowKeys(
  regionRefs: RefObject<HTMLElement | null>[],
  rowRef: RefObject<HTMLUListElement | null>,
  onMove: (move: RowKeyMove) => void,
): void {
  const handleMove = useEffectEvent(onMove);
  const isInRegion = useEffectEvent(
    (target: EventTarget | null): boolean =>
      target instanceof Node && regionRefs.some((region) => region.current?.contains(target)),
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent): void {
      const row = rowRef.current;
      if (!row || event.defaultPrevented) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (isTextEntryTarget(event.target) || isMediaTarget(event.target) || hasOpenDialog()) return;

      const isOnBody = event.target === document.body;
      if (!isOnBody && !isInRegion(event.target)) return;

      const isRightToLeft = window.getComputedStyle(row).direction === "rtl";
      const goesRight = event.key === "ArrowRight";
      event.preventDefault();
      handleMove({
        direction: goesRight !== isRightToLeft ? 1 : -1,
        fromIndex: findSlotIndex(row, event.target),
      });
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [rowRef]);
}
