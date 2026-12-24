/** The bar of the six reactions that floats over a post, just above the React button (decision 0017). */

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, ReactElement, RefObject } from "react";

import type { ReactionType } from "../../api/newsletterApi";
import { REACTION_TYPES } from "../../api/newsletterApi";
import type { DismissReason } from "../../hooks/useDismissLayer";
import { useDismissLayer } from "../../hooks/useDismissLayer";
import type { FeedSurface } from "./feedSurface";
import {
  LINE_BUTTON_ON_CLASS,
  LINE_TONE,
  REACTION_EMOJI,
  REACTION_NAME,
} from "./reactionDisplay";

/**
 * The floating bar. It starts at the start edge of the line (`start-0`, so at the right in Arabic) and is
 * never wider than the line (`max-w-full`), so it cannot leave the post: on a 360 px phone the six 32 px
 * options (192 px) plus the padding fit in the 220 px the Home card leaves. Its fill and border come from the
 * surface (`LINE_TONE`).
 */
const BAR_CLASS =
  "absolute bottom-full start-0 z-30 mb-2 flex w-max max-w-full gap-0.5 rounded-full border p-1 " +
  "shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)]";

/** One reaction in the bar: 32 px wide while there is room, narrower only if the line itself is narrower. */
const OPTION_CLASS =
  "flex h-8 min-w-0 flex-1 basis-8 items-center justify-center rounded-full border text-xl transition-colors " +
  "focus-visible:outline-3 focus-visible:outline-offset-2";

/** Where focus starts: on the member's own reaction, or on the first one. */
function startingIndex(current: ReactionType | null): number {
  const index = current ? REACTION_TYPES.indexOf(current) : -1;
  return index === -1 ? 0 : index;
}

/** The button of the reaction at `index` inside the bar. */
function optionAt(bar: HTMLElement, index: number): HTMLButtonElement | undefined {
  return bar.querySelectorAll<HTMLButtonElement>("button")[index];
}

interface ReactionPickerProps {
  /** The member's own reaction: it starts with focus and shows as pressed. Null when they have not reacted. */
  current: ReactionType | null;
  /** What the post sits on; decides the bar's colours. */
  surface: FeedSurface;
  /** The React button: pressing it is not "outside", and the bar closes when it scrolls away. */
  triggerRef: RefObject<HTMLElement | null>;
  /** Called with the reaction that was picked (the same one as `current` takes the reaction back). */
  onPick: (type: ReactionType) => void;
  /** Called when the bar should close without a pick. */
  onDismiss: (reason: DismissReason) => void;
  /** Gives the bar its id, so the React button can point at it with `aria-controls`. */
  id: string;
}

/**
 * The bar of reactions. It is mounted only while open. On opening, focus goes to the member's own
 * reaction (or the first one) and the bar is scrolled into view if the post sits at the edge of a
 * scrolling card. Left and Right move between the reactions, mirrored in Arabic; Enter or Space picks.
 * Esc, a press outside, Tab away and scrolling the post away close it (see `useDismissLayer`).
 *
 * @param props - The member's reaction, what the post sits on, the React button, and what to do on a pick or a dismissal.
 * @returns The bar.
 */
export function ReactionPicker({
  current,
  surface,
  triggerRef,
  onPick,
  onDismiss,
  id,
}: ReactionPickerProps): ReactElement {
  const barRef = useRef<HTMLDivElement>(null);
  const [startIndex] = useState(() => startingIndex(current));
  // Only the option last focused is in the Tab order, so Tab leaves the bar after one stop.
  const [activeIndex, setActiveIndex] = useState(startIndex);
  const tone = LINE_TONE[surface];
  useDismissLayer({ layerRef: barRef, triggerRef, onDismiss });

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;
    optionAt(bar, startIndex)?.focus({ preventScroll: true });
    bar.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [startIndex]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const bar = barRef.current;
    if (!bar) return;
    // Handled here, so the card row does not also move to the next card (it ignores a handled key).
    event.preventDefault();
    const isRightToLeft = window.getComputedStyle(bar).direction === "rtl";
    const step = (event.key === "ArrowRight") !== isRightToLeft ? 1 : -1;
    const count = REACTION_TYPES.length;
    optionAt(bar, (activeIndex + step + count) % count)?.focus();
  }

  return (
    <div
      ref={barRef}
      id={id}
      role="toolbar"
      aria-label="Choose a reaction"
      onKeyDown={handleKeyDown}
      className={`${BAR_CLASS} ${tone.floating}`}
    >
      {REACTION_TYPES.map((type, index) => (
        <button
          key={type}
          type="button"
          aria-label={REACTION_NAME[type]}
          aria-pressed={current === type}
          title={REACTION_NAME[type]}
          tabIndex={index === activeIndex ? 0 : -1}
          onFocus={() => setActiveIndex(index)}
          onClick={() => onPick(type)}
          className={`${OPTION_CLASS} ${tone.focus} ${current === type ? LINE_BUTTON_ON_CLASS : tone.optionIdle}`}
        >
          <span aria-hidden="true">{REACTION_EMOJI[type]}</span>
        </button>
      ))}
    </div>
  );
}
