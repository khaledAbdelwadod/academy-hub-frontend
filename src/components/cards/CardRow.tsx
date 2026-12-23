/** The sideways row of cards: slots, centring, the card in focus, edge arrows, wheel and key control. */

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { CARD_FOCUS_SELECTOR } from "./cardStyles";
import { RowArrows } from "./RowArrows";
import { useCardRowScroll } from "./useCardRowScroll";
import { useRowKeys } from "./useRowKeys";
import type { RowKeyMove } from "./useRowKeys";
import { useRowWheel } from "./useRowWheel";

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
 * Card sizes and gaps (see the design notes, 4.1): phone size under 900 px wide, then 30 % of the
 * screen width, capped at 600 px from 2000 px wide. The row and its slots read these variables.
 */
const ROW_SIZE_CLASS =
  "[--gap:14px] min-[640px]:[--gap:24px] [--card-w:clamp(260px,78vw,340px)] min-[900px]:[--card-w:30vw] min-[2000px]:[--card-w:600px]";

/**
 * The row itself. Spacers before and after the cards let the first and last card sit in the middle;
 * when every card fits (`data-fits`) the spacers grow instead, which centres the whole group.
 */
const ROW_CLASS =
  "absolute inset-0 flex snap-x snap-mandatory gap-[var(--gap)] overflow-x-auto overflow-y-hidden overscroll-x-contain pb-7 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden " +
  "before:shrink-0 before:basis-[max(0px,calc((100%_-_var(--card-w))_/_2_-_var(--gap)))] before:content-[''] " +
  "after:shrink-0 after:basis-[max(0px,calc((100%_-_var(--card-w))_/_2_-_var(--gap)))] after:content-[''] " +
  "data-[fits=true]:before:grow data-[fits=true]:before:basis-0 data-[fits=true]:after:grow data-[fits=true]:after:basis-0";

const SLOT_CLASS =
  "card-slot group/slot flex shrink-0 basis-[var(--card-w)] snap-center snap-always";

/** Move keyboard focus to the main control of the card in a slot. */
function focusSlot(row: HTMLUListElement, index: number): void {
  const slot = row.children[index];
  slot?.querySelector<HTMLElement>(CARD_FOCUS_SELECTOR)?.focus({ preventScroll: true });
}

/**
 * The row of cards: centres the card in focus, moves by arrows, keys, wheel and swipe, and keeps
 * the card in focus marked (`data-current`) on its slot.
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
  const { rowRef, current, fits, centerOn, setCurrent } = useCardRowScroll(initialIndex);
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

  useRowWheel(rowRef, (direction) => moveTo(current + direction, false));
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

  // In "all cards fit" mode nothing scrolls, so the card that receives focus becomes the one in focus.
  function handleFocus(index: number): void {
    if (fits) setCurrent(index);
  }

  return (
    <div ref={regionRef} className={`relative h-full ${ROW_SIZE_CLASS}`}>
      <ul
        ref={rowRef}
        role="list"
        aria-label="Navigation cards"
        data-fits={fits}
        className={ROW_CLASS}
      >
        {cards.map((card, index) => (
          <li
            key={card.id}
            className={SLOT_CLASS}
            data-current={index === current}
            onFocus={() => handleFocus(index)}
          >
            {card.content}
          </li>
        ))}
      </ul>

      {!fits && (
        <RowArrows
          canGoPrevious={current > 0}
          canGoNext={current < lastIndex}
          onPrevious={() => moveTo(current - 1, false)}
          onNext={() => moveTo(current + 1, false)}
        />
      )}

      <p className="sr-only" role="status" aria-live="polite">
        {announcedIndex !== null &&
          `Card ${announcedIndex + 1} of ${cards.length}: ${cards[announcedIndex]?.label ?? ""}`}
      </p>
    </div>
  );
}
