/** The standard title bar of every screen: Back at the start, the title in the centre, the bell at the end. */

import type { ReactElement, ReactNode } from "react";

import { DARK_FOCUS_RING_CLASS } from "./darkGlass";
import { ArrowBackIcon } from "./DirectionIcons";

const BAR_CLASS =
  "relative z-20 mx-1.5 mt-1.5 grid h-14 shrink-0 items-center gap-2 rounded-2xl border border-white/15 bg-black px-1.5 text-white";

/*
 * The two side columns are always equal, so the title sits in the middle of the bar with or without a bell.
 * They are only as wide as what they can hold, which leaves the title as much room as possible.
 */
const COLUMNS_WITH_BACK_CLASS = "grid-cols-[5rem_minmax(0,1fr)_5rem]";
const COLUMNS_WITHOUT_BACK_CLASS = "grid-cols-[2.75rem_minmax(0,1fr)_2.75rem]";

interface TitleBarProps {
  title: string;
  /** Leave it out where there is nowhere to go back to: no Back button is shown then. */
  onBack?: (() => void) | undefined;
  /** What sits at the end of the bar: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The project's standard for the top of a screen (decision 0034). Every page and window uses this bar and
 * does not draw its own title or Back button. It is one solid black bar, 56 px high, and mirrors itself in
 * right-to-left languages. A long title is cut off with an ellipsis.
 *
 * @param props - The title, the Back action if any, and the content for the end of the bar.
 * @returns The bar, holding the screen's `h1`.
 */
export function TitleBar({ title, onBack, children }: TitleBarProps): ReactElement {
  return (
    <header className={`${BAR_CLASS} ${onBack ? COLUMNS_WITH_BACK_CLASS : COLUMNS_WITHOUT_BACK_CLASS}`}>
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className={`flex h-11 items-center gap-1.5 justify-self-start rounded-xl px-2 text-base font-medium transition-colors hover:bg-white/15 ${DARK_FOCUS_RING_CLASS}`}
        >
          <ArrowBackIcon />
          Back
        </button>
      )}
      {/* `dir="auto"`: a title can be a name someone typed, such as a team's. */}
      <h1 dir="auto" title={title} className="col-start-2 truncate text-center text-base font-semibold sm:text-lg">
        {title}
      </h1>
      <div className="col-start-3 justify-self-end">{children}</div>
    </header>
  );
}
