/** The sideways row of cards: slots, centring, the card in focus, edge arrows and key control. */

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { CARD_FOCUS_SELECTOR } from "./cardStyles";
import { RowArrows } from "./RowArrows";
import { useBlockRowWheel } from "./useBlockRowWheel";
import { useCardFocusAmount } from "./useCardFocusAmount";
import { useCardRowScroll } from "./useCardRowScroll";
import { useRowKeys } from "./useRowKeys";
import type { RowKeyMove } from "./useRowKeys";

/** One card in the row. */
export interface RowCard {
  id: string;
  /** The card's name, announced to screen readers when the row moves to it. */
  label: string;
  /** The card itself. Its outer element carries `CARD_SURFACE_CLASS`; its main control carries `data-card-focus`. */
  content: ReactNode;
}

/** A request to slide the row to a card; a new `token` makes a new request. */
export interface SlideRequest {
  index: number;
  token: string;
}

interface CardRowProps {
  cards: RowCard[];
  /** The card centred when the row first appears. */
  initialIndex: number;
  /** Give keyboard focus to the starting card (used when coming back from a page). */
  focusStartCard: boolean;
  /** Slides the row to a card when `token` changes. */
  slideTo: SlideRequest | null;
}

/**
 * Card sizes and gaps (decision 0014): the card in focus is `--card-w` wide (80 % of the screen, set once
 * in `index.css` because the top strip needs it too), and the cards beside it are shown at
 * `--card-min-scale` of that size (the stylesheet scales them). The row and its slots read these variables.
 *
 * - `--gap`: the space between the card in focus and its smaller neighbours; 14 px, and 24 px from 640 px wide.
 * - `--card-pull`: a scaled-down card leaves empty space around it, so each slot is pulled this far (a
 *   negative margin) toward its neighbours. That keeps the neighbours peeking in at the screen edges with
 *   exactly `--gap` between them and the card in focus. It is a quarter of the width the card loses.
 */
const ROW_SIZE_CLASS =
  "[--gap:14px] min-[640px]:[--gap:24px] [--card-min-scale:0.85] " +
  "[--card-pull:calc(var(--card-w)_*_(1_-_var(--card-min-scale))_/_4)]";

/**
 * The row itself. Spacers before and after the cards let the first and last card sit in the middle:
 * each is half the free width, less the gap and plus the pull of the slot next to it.
 *
 * The padding above and below is the card's margin from the screen (decision 0015). On a narrow screen the
 * row sits under the top strip (when there is one), so the card starts 8 px under it; on a wide screen
 * (`card-wide`) the strip lies over the screen beside the card, so the card in focus runs from 16 px under
 * the top of the screen to 16 px above its bottom. The side cards are smaller, so they start lower.
 */
const ROW_CLASS =
  "absolute inset-0 flex snap-x snap-mandatory gap-[var(--gap)] overflow-x-auto overflow-y-hidden overscroll-x-contain pb-7 pt-2 card-wide:py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden " +
  "before:shrink-0 before:basis-[max(0px,calc((100%_-_var(--card-w))_/_2_-_var(--gap)_+_var(--card-pull)))] before:content-[''] " +
  "after:shrink-0 after:basis-[max(0px,calc((100%_-_var(--card-w))_/_2_-_var(--gap)_+_var(--card-pull)))] after:content-['']";

const SLOT_CLASS =
  "card-slot group/slot -mx-[var(--card-pull)] flex shrink-0 basis-[var(--card-w)] snap-center snap-always";

/** Move keyboard focus to the main control of the card in a slot. */
function focusSlot(row: HTMLUListElement, index: number): void {
  const slot = row.children[index];
  slot?.querySelector<HTMLElement>(CARD_FOCUS_SELECTOR)?.focus({ preventScroll: true });
}

/**
 * The row of cards: centres the card in focus, moves by arrows, keys and swipe (never by the mouse
 * wheel or trackpad), grows the card arriving in the middle and shrinks the one leaving, and keeps the
 * card in focus marked (`data-current`) on its slot.
 *
 * @param props - The cards, where to start, whether to focus the start card, and an optional slide request.
 * @returns The row with its edge arrows and a screen-reader announcement area.
 */
export function CardRow({
  cards,
  initialIndex,
  focusStartCard,
  slideTo,
}: CardRowProps): ReactElement {
  const regionRef = useRef<HTMLDivElement>(null);
  const { rowRef, current, centerOn, setCurrent } = useCardRowScroll(initialIndex);
  const [announcedIndex, setAnnouncedIndex] = useState<number | null>(null);
  const [start] = useState({ index: initialIndex, shouldFocus: focusStartCard });
  const lastIndex = cards.length - 1;

  const moveTo = useCallback(
    (index: number, shouldFocus: boolean) => {
      const target = Math.max(0, Math.min(lastIndex, index));
      if (shouldFocus && rowRef.current) focusSlot(rowRef.current, target);
      centerOn(target, true);
      setCurrent(target);
      setAnnouncedIndex(target);
    },
    [lastIndex, rowRef, centerOn, setCurrent],
  );

  // The sizes are written after the row has centred itself, so the first paint is already right.
  useCardFocusAmount(rowRef);
  useBlockRowWheel(rowRef);
  useRowKeys(regionRef, rowRef, ({ direction, fromIndex }: RowKeyMove) =>
    moveTo((fromIndex ?? current) + direction, fromIndex !== null),
  );

  // Coming back from a page: keyboard focus returns to the card that was opened. `start` is frozen at
  // mount, so later changes to the props never steal focus.
  useEffect(() => {
    if (start.shouldFocus && rowRef.current) focusSlot(rowRef.current, start.index);
  }, [start, rowRef]);

  // A slide request only scrolls; the card in focus then follows the scroll position as usual.
  const slideToken = slideTo?.token ?? null;
  const slideIndex = slideTo?.index ?? null;
  useEffect(() => {
    if (slideToken !== null && slideIndex !== null) centerOn(slideIndex, true);
  }, [slideToken, slideIndex, centerOn]);

  return (
    <div ref={regionRef} className={`relative h-full ${ROW_SIZE_CLASS}`}>
      <ul ref={rowRef} role="list" aria-label="Navigation cards" className={ROW_CLASS}>
        {cards.map((card, index) => (
          <li key={card.id} className={SLOT_CLASS} data-current={index === current}>
            {card.content}
          </li>
        ))}
      </ul>

      <RowArrows
        canGoPrevious={current > 0}
        canGoNext={current < lastIndex}
        onPrevious={() => moveTo(current - 1, false)}
        onNext={() => moveTo(current + 1, false)}
      />

      <p className="sr-only" role="status" aria-live="polite">
        {announcedIndex !== null &&
          `Card ${announcedIndex + 1} of ${cards.length}: ${cards[announcedIndex]?.label ?? ""}`}
      </p>
    </div>
  );
}
