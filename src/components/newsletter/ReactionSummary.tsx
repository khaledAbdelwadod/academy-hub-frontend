/** The summary of a post's reactions (decision 0017): the top few as overlapping icons with the total, and a panel with every count. */

import { useEffect, useRef } from "react";
import type { KeyboardEvent, ReactElement, Ref, RefObject } from "react";

import type { DismissReason } from "../../hooks/useDismissLayer";
import { useDismissLayer } from "../../hooks/useDismissLayer";
import type { FeedSurface } from "./feedSurface";
import type { ReactionCount } from "./reactionDisplay";
import { LINE_TONE, REACTION_EMOJI, REACTION_NAME, SUMMARY_ICON_COUNT } from "./reactionDisplay";

/** The small round icon of one reaction; the next icon overlaps it by 6 px (`-ms-1.5`, a logical margin). */
const ICON_CLASS =
  "relative flex size-5 shrink-0 items-center justify-center rounded-full border text-[13px] leading-none " +
  "[&:not(:first-child)]:-ms-1.5";

interface ReactionSummaryButtonProps {
  /** The reactions somebody chose, most chosen first; the first few are drawn. Never empty. */
  reactions: ReactionCount[];
  /** How many reactions the post has in all. */
  total: number;
  /** What the post sits on; decides the colours. */
  surface: FeedSurface;
  /** Whether the counts panel is open. */
  isOpen: boolean;
  /** Id of the counts panel, for `aria-controls`. */
  panelId: string;
  onToggle: () => void;
  /** The button itself, so the host can return focus to it. */
  ref?: Ref<HTMLButtonElement>;
}

/**
 * The button of the summary: the most used reactions as small overlapping icons, then the total. The
 * first icon is on top. Its accessible name is the total ("15 reactions"); the icons are decoration.
 *
 * @param props - The reactions to draw, the total, what the post sits on, whether the panel is open, and the toggle action.
 * @returns The button.
 */
export function ReactionSummaryButton({
  reactions,
  total,
  surface,
  isOpen,
  panelId,
  onToggle,
  ref,
}: ReactionSummaryButtonProps): ReactElement {
  const tone = LINE_TONE[surface];
  const icons = reactions.slice(0, SUMMARY_ICON_COUNT);
  return (
    <button
      ref={ref}
      type="button"
      aria-label={`${total} ${total === 1 ? "reaction" : "reactions"}`}
      aria-expanded={isOpen}
      aria-controls={isOpen ? panelId : undefined}
      onClick={onToggle}
      className={`flex h-8 min-w-0 items-center gap-1.5 rounded-full px-1.5 text-xs transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 ${tone.quietButton} ${tone.focus}`}
    >
      <span aria-hidden="true" className="flex shrink-0 items-center">
        {icons.map(({ type }, index) => (
          // The z-index is the one value that depends on the data: the first icon sits on top of the next.
          <span key={type} style={{ zIndex: icons.length - index }} className={`${ICON_CLASS} ${tone.summaryIcon}`}>
            {REACTION_EMOJI[type]}
          </span>
        ))}
      </span>
      <span aria-hidden="true" className="truncate">
        {total}
      </span>
    </button>
  );
}

/** The floating panel: it starts at the start edge of the line and is never wider than the line. */
const PANEL_CLASS =
  "absolute bottom-full start-0 z-30 mb-2 w-52 max-w-full rounded-xl border p-2 " +
  "shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)]";

interface ReactionCountsPanelProps {
  /** The reactions somebody chose, most chosen first. */
  reactions: ReactionCount[];
  /** What the post sits on; decides the colours. */
  surface: FeedSurface;
  /** The summary button: pressing it is not "outside", and the panel closes when it scrolls away. */
  triggerRef: RefObject<HTMLElement | null>;
  /** Called when the panel should close because of Esc, a press outside, Tab away or scrolling. */
  onDismiss: (reason: DismissReason) => void;
  /** Called when the close button is pressed. */
  onClose: () => void;
  /** Gives the panel its id, so the summary button can point at it with `aria-controls`. */
  id: string;
}

/**
 * The small panel that lists every reaction with its count, highest first (counts only: who reacted is
 * not known to the app). It is mounted only while open; focus goes to its close button, and the panel
 * is scrolled into view if the post sits at the edge of a scrolling card.
 *
 * @param props - The reactions, what the post sits on, the summary button, and what to do when the panel closes.
 * @returns The panel.
 */
export function ReactionCountsPanel({
  reactions,
  surface,
  triggerRef,
  onDismiss,
  onClose,
  id,
}: ReactionCountsPanelProps): ReactElement {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const tone = LINE_TONE[surface];
  useDismissLayer({ layerRef: panelRef, triggerRef, onDismiss });

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, []);

  /** Left and Right do nothing here; handled, so the card row does not move away from the open panel. */
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") event.preventDefault();
  }

  return (
    <div
      ref={panelRef}
      id={id}
      role="dialog"
      aria-label="Reactions"
      onKeyDown={handleKeyDown}
      className={`${PANEL_CLASS} ${tone.floating}`}
    >
      <div className="flex items-center justify-between gap-2 ps-1">
        <h3 className={`text-sm font-semibold ${tone.panelTitle}`}>Reactions</h3>
        <button
          ref={closeRef}
          type="button"
          aria-label="Close reactions"
          onClick={onClose}
          className={`flex size-8 items-center justify-center rounded-full text-lg leading-none transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 ${tone.quietButton} ${tone.focus}`}
        >
          <span aria-hidden="true">&times;</span>
        </button>
      </div>
      <ul className="mt-1 flex flex-col">
        {reactions.map(({ type, count }) => (
          <li key={type} className={`flex items-center justify-between gap-2 px-1 py-1 text-sm ${tone.panelRow}`}>
            <span className="flex items-center gap-2">
              <span aria-hidden="true" className="text-lg leading-none">
                {REACTION_EMOJI[type]}
              </span>
              {REACTION_NAME[type]}
            </span>
            <span>{count}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
