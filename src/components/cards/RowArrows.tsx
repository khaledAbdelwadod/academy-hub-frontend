/** The "<" and ">" buttons at the two edges of the screen, vertically centred, that step the row one card. */

import type { ReactElement } from "react";

import { ChevronEndIcon, ChevronStartIcon } from "../ui/DirectionIcons";
import { ROUND_ICON_BUTTON_CLASS } from "../ui/roundIconButton";

interface RowArrowsProps {
  canGoPrevious: boolean;
  canGoNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

/** The arrows sit over the card row's black background, so their keyboard focus ring is white. */
const ARROW_CLASS =`${ROUND_ICON_BUTTON_CLASS} [--round-button-ring:var(--color-white)] absolute top-1/2 z-10 -translate-y-1/2 shadow-[0_6px_16px_-6px_rgba(0,0,0,0.45)] aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-white/85`;

/**
 * The previous/next buttons.
 *
 * "Previous" sits at the start edge and "next" at the end edge, so in Arabic they swap sides along with
 * the whole row. At either end of the row the matching button is dimmed but stays in the tab order
 * (`aria-disabled`, not `disabled`), so keyboard focus does not jump away when the end is reached.
 *
 * @param props - Whether each direction is possible, and what each button does.
 * @returns The two buttons.
 */
export function RowArrows({
  canGoPrevious,
  canGoNext,
  onPrevious,
  onNext,
}: RowArrowsProps): ReactElement {
  return (
    <>
      <button
        type="button"
        aria-label="Previous card"
        aria-disabled={!canGoPrevious}
        onClick={() => canGoPrevious && onPrevious()}
        className={`${ARROW_CLASS} start-2`}
      >
        <ChevronStartIcon />
      </button>
      <button
        type="button"
        aria-label="Next card"
        aria-disabled={!canGoNext}
        onClick={() => canGoNext && onNext()}
        className={`${ARROW_CLASS} end-2`}
      >
        <ChevronEndIcon />
      </button>
    </>
  );
}
