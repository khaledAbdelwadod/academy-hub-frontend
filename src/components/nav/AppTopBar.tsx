/** The slim bar at the top of every page the cards open: a back arrow at the start, an optional title, the bell at the end. */

import type { ReactElement, ReactNode } from "react";

import { ArrowBackIcon } from "../ui/DirectionIcons";
import { ROUND_ICON_BUTTON_CLASS, ROUND_ICON_BUTTON_DARK_CLASS } from "../ui/roundIconButton";

interface AppTopBarProps {
  /** Returns to the card row. */
  onBack: () => void;
  /** The page's name, on a page that lies over the grass: it is white, and the back button dark glass. */
  grassTitle?: string | null;
  /** What sits at the end of the bar: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The top bar of a page. The card row has its own bar (`CardRowHeader`), with no back arrow.
 *
 * @param props - The back action, the title of a page over the grass, and the content for the end of the bar.
 * @returns The bar.
 */
export function AppTopBar({ onBack, grassTitle, children }: AppTopBarProps): ReactElement {
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between px-3">
      <button
        type="button"
        aria-label="Back to the cards"
        onClick={onBack}
        className={grassTitle ? ROUND_ICON_BUTTON_DARK_CLASS : ROUND_ICON_BUTTON_CLASS}
      >
        <ArrowBackIcon />
      </button>
      {grassTitle && (
        // Centred on the bar itself, so it stays in the middle with or without a bell.
        <h1 className="pointer-events-none absolute inset-x-16 truncate text-center text-xl font-bold text-white">
          {grassTitle}
        </h1>
      )}
      {children}
    </header>
  );
}
