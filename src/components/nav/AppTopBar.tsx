/** The slim bar at the top of every page the cards open: a back arrow at the start, the bell at the end. */

import type { ReactElement, ReactNode } from "react";

import { ArrowBackIcon } from "../ui/DirectionIcons";
import { ROUND_ICON_BUTTON_CLASS } from "../ui/roundIconButton";

interface AppTopBarProps {
  /** Returns to the card row. */
  onBack: () => void;
  /** What sits at the end of the bar: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The top bar of a page. The card row has its own strip (`CardRowTopBar`), with no back arrow.
 *
 * @param props - The back action and the content for the end of the bar.
 * @returns The bar.
 */
export function AppTopBar({ onBack, children }: AppTopBarProps): ReactElement {
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between px-3">
      <button
        type="button"
        aria-label="Back to the cards"
        onClick={onBack}
        className={ROUND_ICON_BUTTON_CLASS}
      >
        <ArrowBackIcon />
      </button>
      {children}
    </header>
  );
}
