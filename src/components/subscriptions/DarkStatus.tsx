/** What the Subscriptions pages show while something loads, and when it could not be loaded. */

import type { ReactElement } from "react";

import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { OUTLINE_BUTTON_CLASS } from "./darkStyles";

/** Pulsing grey cards, with the wording for a screen reader. */
export function LoadingCards({ label, gridClassName = "grid gap-3" }: { label: string; gridClassName?: string }): ReactElement {
  return (
    <>
      <p role="status" className="sr-only">
        {label}
      </p>
      <div aria-hidden="true" className={gridClassName}>
        {[0, 1, 2].map((key) => (
          <div key={key} className={`h-40 rounded-[22px] motion-safe:animate-pulse ${DARK_GLASS_CLASS}`} />
        ))}
      </div>
    </>
  );
}

/** The server's message in a dark red box, with "Try again". */
export function ErrorBox({ message, onRetry }: { message: string; onRetry: () => void }): ReactElement {
  return (
    <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
      <p>{message}</p>
      <button type="button" onClick={onRetry} className={OUTLINE_BUTTON_CLASS}>
        Try again
      </button>
    </div>
  );
}
