/** One day of the month grid: a button for the day, and its events (names on wide screens, dots on narrow ones). */

import type { ReactElement } from "react";

import type { CalendarEvent } from "../../api/eventApi";
import { formatDayName, formatTime } from "../../utils/calendarDates";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { answerWord, eventToneClassName } from "./eventTone";

/** Most dots shown on a narrow screen before the rest are implied by the day's list below the grid. */
const MAX_DOTS = 3;

interface DayCellProps {
  day: Date;
  dayKey: string;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  events: CalendarEvent[];
  canCreate: boolean;
  onSelect: () => void;
  onCreate: () => void;
  onOpenEvent: (event: CalendarEvent) => void;
}

function EventChip({ event, onOpen }: { event: CalendarEvent; onOpen: (event: CalendarEvent) => void }): ReactElement {
  const answer = answerWord(event);
  return (
    <button
      type="button"
      onClick={() => onOpen(event)}
      title={`${formatTime(event.start)} ${event.title}`}
      className={`relative w-full truncate rounded-lg px-1.5 py-1 text-start text-xs font-bold hover:brightness-110 ${DARK_FOCUS_RING_CLASS} ${eventToneClassName(event)}`}
    >
      {formatTime(event.start)} <bdi>{event.title}</bdi>
      {answer && <span className="sr-only">, {answer}</span>}
    </button>
  );
}

/** The whole cell as one button, under the event names and the "+". It is read as "12 January, 2 events". */
function DayButton({ day, isToday, isSelected, events, canCreate, onSelect, onCreate }: DayCellProps): ReactElement {
  const count = `${events.length} ${events.length === 1 ? "event" : "events"}`;
  return (
    <button
      type="button"
      aria-label={`${formatDayName(day)}, ${count}`}
      aria-pressed={isSelected}
      aria-current={isToday ? "date" : undefined}
      onClick={onSelect}
      onDoubleClick={canCreate ? onCreate : undefined}
      className={`absolute inset-0 flex flex-col items-center gap-1 rounded-lg pt-1 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white min-[900px]:items-start min-[900px]:ps-1.5 ${
        isSelected ? "ring-2 ring-inset ring-mint" : ""
      }`}
    >
      <span
        className={`flex size-6 items-center justify-center rounded-full text-sm font-bold ${
          isToday ? "bg-mint text-neutral-950" : ""
        }`}
      >
        {day.getDate()}
      </span>
      <span aria-hidden="true" className="flex gap-0.5 min-[900px]:hidden">
        {events.slice(0, MAX_DOTS).map((event) => (
          <span key={event.id} className="size-1.5 rounded-full bg-mint" />
        ))}
      </span>
    </button>
  );
}

export function DayCell(props: DayCellProps): ReactElement {
  const { day, isCurrentMonth, events, canCreate, onCreate, onOpenEvent } = props;

  return (
    <div
      className={`group relative min-h-13 min-w-0 border-t border-white/10 min-[900px]:min-h-28 ${
        isCurrentMonth ? "text-white" : "text-white/50"
      }`}
    >
      <DayButton {...props} />
      {/* The empty space here lets clicks through to the day's button. */}
      <div className="pointer-events-none relative hidden flex-col gap-1 px-1 pb-1 pt-9 min-[900px]:flex">
        {events.map((event) => (
          <div key={event.id} className="pointer-events-auto">
            <EventChip event={event} onOpen={onOpenEvent} />
          </div>
        ))}
      </div>
      {canCreate && (
        <button
          type="button"
          aria-label={`New event on ${formatDayName(day)}`}
          onClick={onCreate}
          className={`absolute end-0 top-0 hidden size-11 items-center justify-center rounded-full text-2xl leading-none text-mint opacity-0 hover:bg-white/10 focus-visible:opacity-100 group-hover:opacity-100 min-[900px]:flex ${DARK_FOCUS_RING_CLASS}`}
        >
          +
        </button>
      )}
    </div>
  );
}
