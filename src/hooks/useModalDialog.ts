/** Shows a `<dialog>` element as a modal window for as long as it is mounted. */

import { useLayoutEffect } from "react";
import type { RefObject } from "react";

/**
 * Open the dialog with the browser's own modal mode (`showModal`), before the first paint.
 *
 * The browser then does the parts that are easy to get wrong by hand: the dialog is drawn in the top
 * layer (above every other element, whatever its z-index and whatever clips or transforms its parents),
 * everything behind it is inert (no focus, no clicks, no screen-reader reading), and Tab stays inside it.
 * It is not closed here: the host unmounts the dialog, which removes it from the top layer.
 *
 * @param dialogRef - The `<dialog>` element.
 */
export function useModalDialog(dialogRef: RefObject<HTMLDialogElement | null>): void {
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    // Already open when React re-runs the effect in development (StrictMode); `showModal` would throw on some browsers.
    if (dialog && !dialog.open) dialog.showModal();
  }, [dialogRef]);
}
