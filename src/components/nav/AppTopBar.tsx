/** The slim bar at the top of every signed-in screen: a back arrow at the start (pages only), the bell at the end. */

import type { ReactElement, ReactNode } from "react";

import { ArrowBackIcon } from "../ui/DirectionIcons";
import { ROUND_ICON_BUTTON_CLASS } from "../ui/roundIconButton";

interface AppTopBarProps {
  /** Returns to the card row. Pass it on pages; leave it out on the card row itself, which shows no back arrow. */
  onBack?: () => void;
  /** What sits at the end of the bar: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The top bar.
 *
 * @param props - An optional back action and the content for the end of the bar.
 * @returns The bar.
 */
export function AppTopBar({ onBack, children }: AppTopBarProps): ReactElement {
  return (
    <header className="relative z-20 flex h-14 shrink-0 items-center justify-between px-3">
      {onBack ? (
        <button
          type="button"
          aria-label="Back to the cards"
          onClick={onBack}
          className={ROUND_ICON_BUTTON_CLASS}
        >
          <ArrowBackIcon />
        </button>
      ) : (
        <span />
      )}
      {children}
    </header>
  );
}
