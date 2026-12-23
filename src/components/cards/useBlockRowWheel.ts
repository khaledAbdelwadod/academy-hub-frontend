/** Keeps the mouse wheel and the trackpad from moving the card row; they only scroll things inside a card. */

import { useEffect } from "react";
import type { RefObject } from "react";

/** Pixels of slack when deciding that a scrolling area has reached its end. */
const SCROLL_END_TOLERANCE_PX = 1;

type WheelDirection = "up" | "down";

/** Whether an element scrolls vertically and can still move in the wheel's direction. */
function canScrollVertically(element: Element, direction: WheelDirection): boolean {
  const overflowY = window.getComputedStyle(element).overflowY;
  if (overflowY !== "auto" && overflowY !== "scroll") return false;
  if (element.scrollHeight <= element.clientHeight) return false;
  if (direction === "down") {
    return (
      element.scrollTop + element.clientHeight < element.scrollHeight - SCROLL_END_TOLERANCE_PX
    );
  }
  return element.scrollTop > 0;
}

/**
 * Whether something between the wheel's target and the row can scroll up or down by itself.
 * The target may be an SVG icon, which is an `Element` but not an `HTMLElement`, so the walk uses `Element`.
 */
function hasScrollableAncestor(
  target: EventTarget | null,
  row: HTMLElement,
  direction: WheelDirection,
): boolean {
  let element = target instanceof Element ? target : null;
  while (element && element !== row) {
    if (canScrollVertically(element, direction)) return true;
    element = element.parentElement;
  }
  return false;
}

/**
 * Stop the mouse wheel and the trackpad from moving the card row (decision 0014).
 *
 * - A vertical wheel over something that can scroll up or down in that direction (the Home card's
 *   news, an enlarged account card) is left alone, so the browser scrolls that thing.
 * - Every other wheel movement over the row is cancelled: a sideways trackpad swipe or Shift + wheel
 *   (which would scroll the row sideways), and a vertical wheel over a card with nothing to scroll or
 *   whose scrolling area has reached its end. So the wheel never moves the row, and never carries on
 *   to the row when the news reaches its end.
 * - Zooming (Ctrl + wheel, pinch) is left to the browser.
 *
 * The row still moves with the arrow buttons, the Left/Right keys and a touch swipe, none of which
 * produce wheel events.
 *
 * @param rowRef - The scrolling row.
 */
export function useBlockRowWheel(rowRef: RefObject<HTMLUListElement | null>): void {
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;

    function handleWheel(event: WheelEvent): void {
      if (!row || event.ctrlKey) return;
      const isVertical = !event.shiftKey && Math.abs(event.deltaY) > Math.abs(event.deltaX);
      const direction: WheelDirection = event.deltaY > 0 ? "down" : "up";
      if (isVertical && hasScrollableAncestor(event.target, row, direction)) return;
      event.preventDefault();
    }

    // Not passive: cancelling the event is the whole point, and a passive listener cannot do that.
    row.addEventListener("wheel", handleWheel, { passive: false });
    return () => row.removeEventListener("wheel", handleWheel);
  }, [rowRef]);
}
