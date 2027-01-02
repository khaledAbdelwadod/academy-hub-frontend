/** The calendar's top card: previous month, the month's name, next month, "Today" and "+ Event". */

import type { ReactElement } from "react";

import { AddButton } from "../ui/AddButton";
import { GLASS_CARD_CLASS, OUTLINE_BUTTON_CLASS } from "../ui/darkStyles";

interface CalendarToolbarProps {
  title: string;
  canCreate: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToday: () => void;
  onNewEvent: () => void;
}

// The `!` wins over the button's own padding and text size.
const ARROW_CLASS = `size-12 shrink-0 px-0! text-3xl! leading-none! ${OUTLINE_BUTTON_CLASS}`;

export function CalendarToolbar(props: CalendarToolbarProps): ReactElement {
  return (
    <div className={`flex flex-wrap items-center justify-end gap-2 ${GLASS_CARD_CLASS}`}>
      <div className="flex min-w-60 flex-1 items-center gap-2">
        <button type="button" aria-label="Previous month" onClick={props.onPrevious} className={ARROW_CLASS}>
          ‹
        </button>
        <h2 aria-live="polite" className="min-w-0 flex-1 text-center text-lg font-bold">
          {props.title}
        </h2>
        <button type="button" aria-label="Next month" onClick={props.onNext} className={ARROW_CLASS}>
          ›
        </button>
      </div>
      <button type="button" onClick={props.onToday} className={`h-12 ${OUTLINE_BUTTON_CLASS}`}>
        Today
      </button>
      {props.canCreate && (
        <AddButton label="New event" onClick={props.onNewEvent}>
          Event
        </AddButton>
      )}
    </div>
  );
}
