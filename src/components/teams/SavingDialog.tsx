/** Holds the page while a team is being saved, so it can't be left half way. */

import { useRef } from "react";
import type { ReactElement } from "react";

import { useModalDialog } from "../../hooks/useModalDialog";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";

/**
 * A modal "Saving…" window for as long as it is mounted. Everything behind it, the title bar's Back
 * included, takes no clicks or focus, and the app's Esc shortcut stands down while it is open. The
 * browser's own Back button is not stopped.
 *
 * @returns The dialog.
 */
export function SavingDialog(): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useModalDialog(dialogRef);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label="Saving"
      // Esc would otherwise close it while the save is still running.
      onCancel={(event) => event.preventDefault()}
      className={`m-auto rounded-2xl px-8 py-5 text-base font-bold text-white backdrop:bg-black/50 ${DARK_GLASS_CLASS}`}
    >
      Saving…
    </dialog>
  );
}
