/** The card row's screen: the fixed rail and top bar, and the sideways row of full-width windows with its arrows and keys. */

import { useCallback, useEffect, useRef, useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { CardRowHeader } from "./CardRowHeader";
import { CardRowRail } from "./CardRowRail";
import { CARD_FOCUS_SELECTOR } from "./cardStyles";
import type { RailAcademy } from "./railTypes";
import { RowArrows } from "./RowArrows";
import { useBlockRowWheel } from "./useBlockRowWheel";
import { useCardRowScroll } from "./useCardRowScroll";
import { useRowKeys } from "./useRowKeys";
import type { RowKeyMove } from "./useRowKeys";

/** One card in the row. */
export interface RowCard {
  id: string;
  /** The card's name: in the sidebar, and announced to screen readers when the row moves to it. */
  label: string;
  /** What the top bar says while the card is in view; also the name of the card's icon in the rail. */
  title: string;
  /** Set while the card shows an inner view: the top bar's Back button, which returns from it. */
  onBack?: (() => void) | undefined;
  /** The card's icon in the rail and the sidebar. */
  icon: ReactNode;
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
  /** The academy whose logo heads the rail; null on www. */
  academy: RailAcademy | null;
  /** The notification bell for the top bar, or null when there is none. */
  bell: ReactNode;
}

/** The row itself: one full-width slot per card, snapping one card at a time. */
const ROW_CLASS =
  "absolute inset-0 flex snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

/**
 * A slot is as wide as the row, so the neighbouring cards are out of sight; its padding is the card's
 * small margin. From `lg` the side margins also hold the arrow buttons, so they never cover a card.
 */
const SLOT_CLASS = "card-slot group/slot flex shrink-0 basis-full snap-center snap-always p-1.5 lg:px-14";

/** Move keyboard focus to the main control of the card in a slot. */
function focusSlot(row: HTMLUListElement, index: number): void {
  const slot = row.children[index];
  slot?.querySelector<HTMLElement>(CARD_FOCUS_SELECTOR)?.focus({ preventScroll: true });
}

/**
 * The card row screen. The rail and the top bar stay still; the row between them holds one full-width card
 * at a time and moves by the arrows, the keys, a swipe or the rail's icons and sidebar (never by the mouse
 * wheel or trackpad). The next card comes from the end side: the right in English, the left in Arabic.
 *
 * @param props - The cards, where to start, whether to focus the start card, an optional slide request,
 * and what the rail and the top bar show.
 * @returns The screen, with a screen-reader announcement area.
 */
export function CardRow({
  cards,
  initialIndex,
  focusStartCard,
  slideTo,
  academy,
  bell,
}: CardRowProps): ReactElement {
  const regionRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);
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

  useBlockRowWheel(rowRef);
  useRowKeys([regionRef, railRef], rowRef, ({ direction, fromIndex }: RowKeyMove) =>
    moveTo((fromIndex ?? current) + direction, fromIndex !== null),
  );

  // Coming back from a page: keyboard focus returns to the card that was opened. `start` is frozen at
  // mount, so later changes to the props never steal focus.
  useEffect(() => {
    if (start.shouldFocus && rowRef.current) focusSlot(rowRef.current, start.index);
  }, [start, rowRef]);

  // A slide request only scrolls; the current card (and so the title) follows once the row has come to rest.
  const slideToken = slideTo?.token ?? null;
  const slideIndex = slideTo?.index ?? null;
  useEffect(() => {
    if (slideToken !== null && slideIndex !== null) centerOn(slideIndex, true);
  }, [slideToken, slideIndex, centerOn]);

  return (
    <div className="flex h-full">
      <CardRowRail
        ref={railRef}
        academy={academy}
        windows={cards}
        currentIndex={current}
        onJump={(index) => moveTo(index, false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <CardRowHeader title={cards[current]?.title ?? ""} onBack={cards[current]?.onBack}>
          {bell}
        </CardRowHeader>

        <div ref={regionRef} className="relative min-h-0 flex-1">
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
        </div>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {announcedIndex !== null &&
          `Card ${announcedIndex + 1} of ${cards.length}: ${cards[announcedIndex]?.label ?? ""}`}
      </p>
    </div>
  );
}
