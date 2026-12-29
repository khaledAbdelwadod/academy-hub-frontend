/** The part of a card (Home, Account) that scrolls up and down on its own, without moving the row sideways. */

import type { ReactElement, ReactNode, Ref } from "react";

import { CARD_FOCUS_RING_CLASS, CARD_PADDING_CLASS } from "./cardStyles";

interface CardScrollRegionProps {
  /** Names the region for screen readers, e.g. "Your academies". */
  label: string;
  /** Gives the host access to the scrolling element, e.g. to scroll it back to the top. */
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

/**
 * A focusable, labelled, vertically scrolling area.
 *
 * It takes keyboard focus (so the keys can scroll it) and holds the wheel and swipe gestures that
 * scroll up and down. `overscroll-y-contain` keeps a scroll that hits the end from chaining to the page.
 * The thin scroll bar is white on a clear track, so it shows on the dark glass of the card. The padding is the
 * card's (`CARD_PADDING_CLASS`) and the blocks inside are 16 px apart, so the panels line up.
 *
 * @param props - The accessible name, an optional ref to the scroller, and the content.
 * @returns The scrolling region.
 */
export function CardScrollRegion({ label, ref, children }: CardScrollRegionProps): ReactElement {
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={0}
      data-card-focus
      // `LoadMore` measures from here, so a list in a card loads its next page before its end is reached.
      data-scroll-root
      className={`flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overflow-x-hidden overscroll-y-contain ${CARD_PADDING_CLASS} [scrollbar-width:thin] [scrollbar-color:var(--color-white)_transparent] ${CARD_FOCUS_RING_CLASS}`}
    >
      {children}
    </div>
  );
}
