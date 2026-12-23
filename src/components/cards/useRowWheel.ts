/** Turns a vertical mouse wheel over the card row into sideways steps, one card at a time. */

import { useEffect, useEffectEvent } from "react";
import type { RefObject } from "react";

/** A pause this long between wheel events means a new gesture, so a fast spin or a trackpad glide steps once. */
const GESTURE_GAP_MS = 160;
/** After a step, further steps wait this long so the sliding card can settle. */
const STEP_LOCK_MS = 450;
/** Pixels of slack when deciding that a scrolling area has reached its end. */
const SCROLL_END_TOLERANCE_PX = 1;

type StepDirection = 1 | -1;

/** Whether an element scrolls vertically and can still move in the wheel's direction. */
function canScrollVertically(element: HTMLElement, direction: StepDirection): boolean {
  const overflowY = window.getComputedStyle(element).overflowY;
  if (overflowY !== "auto" && overflowY !== "scroll") return false;
  if (element.scrollHeight <= element.clientHeight) return false;
  if (direction > 0) {
    return (
      element.scrollTop + element.clientHeight < element.scrollHeight - SCROLL_END_TOLERANCE_PX
    );
  }
  return element.scrollTop > 0;
}

/** Whether something between the wheel's target and the row can scroll up or down by itself first. */
function hasScrollableAncestor(
  target: EventTarget | null,
  row: HTMLElement,
  direction: StepDirection,
): boolean {
  let element = target instanceof HTMLElement ? target : null;
  while (element && element !== row) {
    if (canScrollVertically(element, direction)) return true;
    element = element.parentElement;
  }
  return false;
}

/**
 * Let the mouse wheel move the row sideways.
 *
 * - A sideways wheel or trackpad swipe is left to the browser, which scrolls and snaps the row itself.
 * - A vertical wheel over something that can scroll up or down (the news, an enlarged account card)
 *   scrolls that first; once it has reached its end, a fresh wheel gesture moves the row.
 * - Elsewhere, a vertical wheel steps one card: wheel down is the next card, wheel up the previous one.
 * - Nothing happens when every card already fits on screen.
 *
 * @param rowRef - The scrolling row.
 * @param onStep - Called with +1 (next card) or -1 (previous card).
 */
export function useRowWheel(
  rowRef: RefObject<HTMLUListElement | null>,
  onStep: (direction: StepDirection) => void,
): void {
  const handleStep = useEffectEvent(onStep);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return undefined;
    let lastEventTime = 0;
    let lockedUntil = 0;

    function handleWheel(event: WheelEvent): void {
      if (!row || event.ctrlKey) return;
      if (Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      if (row.scrollWidth <= row.clientWidth) return;

      const direction: StepDirection = event.deltaY > 0 ? 1 : -1;
      const isNewGesture = event.timeStamp - lastEventTime > GESTURE_GAP_MS;
      lastEventTime = event.timeStamp;
      if (hasScrollableAncestor(event.target, row, direction)) return;

      event.preventDefault();
      if (!isNewGesture || event.timeStamp < lockedUntil) return;
      lockedUntil = event.timeStamp + STEP_LOCK_MS;
      handleStep(direction);
    }

    // Not passive: stepping a card means the page itself must not also scroll.
    row.addEventListener("wheel", handleWheel, { passive: false });
    return () => row.removeEventListener("wheel", handleWheel);
  }, [rowRef]);
}
