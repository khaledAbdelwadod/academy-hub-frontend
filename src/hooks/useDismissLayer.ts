/** Closes a floating layer (a bar, a small panel) on Esc, a press outside it, focus moving away, or its anchor scrolling out of view. */

import { useEffect, useEffectEvent } from "react";
import type { RefObject } from "react";

/** Why a floating layer should close. */
export type DismissReason = "escape" | "outside" | "scrolled-away";

interface DismissLayerOptions {
  /** The floating layer itself. It is mounted only while open, so the hook runs for as long as it is on screen. */
  layerRef: RefObject<HTMLElement | null>;
  /**
   * The button that opens the layer, and the anchor the layer floats from. A press or focus on it does not
   * count as "outside" (the button toggles the layer itself), and when it scrolls out of view the layer closes.
   */
  triggerRef: RefObject<HTMLElement | null>;
  /** Called with the reason when the layer should close. It may be called more than once for one gesture. */
  onDismiss: (reason: DismissReason) => void;
}

/**
 * Dismiss a floating layer the way a menu is dismissed.
 *
 * - Esc closes it. The key is cancelled in the capture phase, so the page's own "Esc goes back to the cards"
 *   shortcut (which ignores a key that was already handled) does not also fire.
 * - A press or a touch outside the layer and its trigger closes it, and so does focus moving outside them
 *   (Tab to the next control).
 * - It closes when the trigger scrolls out of view (an `IntersectionObserver`, which also counts the clipping
 *   of the scrolling card the post sits in).
 *
 * @param options - The layer, its trigger and what to do on dismissal.
 */
export function useDismissLayer({ layerRef, triggerRef, onDismiss }: DismissLayerOptions): void {
  const handleDismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    function isInside(target: EventTarget | null): boolean {
      if (!(target instanceof Node)) return false;
      return Boolean(layerRef.current?.contains(target) || triggerRef.current?.contains(target));
    }

    function handlePointerDown(event: PointerEvent): void {
      if (!isInside(event.target)) handleDismiss("outside");
    }

    function handleFocusIn(event: FocusEvent): void {
      if (!isInside(event.target)) handleDismiss("outside");
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== "Escape") return;
      event.preventDefault();
      handleDismiss("escape");
    }

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("keydown", handleKeyDown, true);

    const trigger = triggerRef.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry && !entry.isIntersecting) handleDismiss("scrolled-away");
    });
    if (trigger) observer.observe(trigger);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("keydown", handleKeyDown, true);
      observer.disconnect();
    };
  }, [layerRef, triggerRef]);
}
