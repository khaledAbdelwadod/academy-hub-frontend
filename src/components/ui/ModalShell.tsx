/** Shared overlay + glass-card chrome for modals: light like the login card, or dark glass. */

import { useId } from "react";
import type { ReactElement, ReactNode } from "react";

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS } from "./darkGlass";

const THEME_CLASSES = {
  light: {
    box: "border border-mint bg-white/40 backdrop-blur-2xl",
    close: "text-black/50 hover:bg-mint/15 hover:text-black",
    title: "text-black",
  },
  glass: {
    box: `text-white ${DARK_GLASS_CLASS}`,
    close: `text-white/70 hover:bg-white/10 hover:text-white ${DARK_FOCUS_RING_CLASS}`,
    title: "text-white",
  },
} as const;

interface ModalShellProps {
  title: string;
  onClose: () => void;
  /** Tailwind max-width class for the card, e.g. "max-w-lg". Defaults to a compact size. */
  maxWidthClassName?: string;
  /** "glass" is for a window opened from a page over the grass. */
  theme?: keyof typeof THEME_CLASSES;
  children: ReactNode;
}

export function ModalShell({
  title,
  onClose,
  maxWidthClassName = "max-w-lg",
  theme = "light",
  children,
}: ModalShellProps): ReactElement {
  const titleId = useId();
  const classes = THEME_CLASSES[theme];

  // role="dialog" + aria-modal also lets the app see that a window is open (the card row and the
  // Esc-to-go-back shortcut stay out of its way, see utils/keyboardGuards.ts).
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center overflow-y-auto bg-black/60 px-4 py-10">
      <button type="button" aria-label="Close" onClick={onClose} className="fixed inset-0 cursor-default" />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`relative w-full rounded-[22px] p-6 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)] sm:p-8 ${classes.box} ${maxWidthClassName}`}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className={`absolute end-5 top-5 flex size-8 items-center justify-center rounded-full text-xl transition-colors ${classes.close}`}
        >
          &times;
        </button>

        <h1 id={titleId} className={`mb-6 text-2xl font-extrabold ${classes.title}`}>
          {title}
        </h1>

        {children}
      </div>
    </div>
  );
}
