/** A small dark window over a page on the grass, for a short form. */

import { useLayoutEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS } from "./darkGlass";

interface DarkDialogProps {
  title: string;
  /** While true (a save is running) the window can't be closed. */
  isBusy: boolean;
  onClose: () => void;
  children: ReactNode;
}

/**
 * A modal window for as long as it is mounted: the browser's own `<dialog>`, so the page behind takes no
 * clicks or focus. It starts on its first field, closes with Esc or "×", and gives focus back to whatever
 * opened it.
 *
 * @param props - The title, whether a save is running, what closing does, and the content.
 * @returns The dialog.
 */
export function DarkDialog({ title, isBusy, onClose, children }: DarkDialogProps): ReactElement {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Read on the first render: once the window is open, the focus is already inside it.
  const [opener] = useState(() => document.activeElement);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return undefined;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector("input")?.focus();
    return () => {
      // Closed first: while it is modal, nothing outside it can take the focus.
      dialog.close();
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [opener]);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (!isBusy) onClose();
      }}
      // A browser may close it on a second Esc whatever `onCancel` says; the page must then let go of it too.
      // The event also follows our own `close()` above, and arrives late: a window that is gone (no element) or
      // open again must not report itself closed.
      onClose={() => {
        const dialog = dialogRef.current;
        if (dialog && !dialog.open) onClose();
      }}
      className={`m-auto w-[calc(100%-24px)] max-w-md overflow-y-auto rounded-[22px] p-5 text-white backdrop:bg-black/60 ${DARK_GLASS_CLASS}`}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          disabled={isBusy}
          onClick={onClose}
          className={`-me-2 flex size-11 shrink-0 items-center justify-center rounded-full text-2xl text-white/70 hover:bg-white/10 hover:text-white disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`}
        >
          &times;
        </button>
      </div>
      {children}
    </dialog>
  );
}
