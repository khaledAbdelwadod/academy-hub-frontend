/** Runs a callback when the Esc key is pressed, while the hook is active. */

import { useEffect } from "react";

/**
 * Listen for the Esc key on the whole document.
 *
 * The callback is skipped when something earlier in the page already handled the key
 * (it called `preventDefault`), so layers such as the bell list can claim Esc first.
 *
 * @param onEscape - Called with the key event. Wrap it in `useCallback` to avoid re-subscribing every render.
 * @param isActive - When false the listener is not installed.
 */
export function useEscapeKey(onEscape: (event: KeyboardEvent) => void, isActive: boolean): void {
  useEffect(() => {
    if (!isActive) return undefined;

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      onEscape(event);
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onEscape, isActive]);
}
