/** On narrow screens, the chosen day's events (the month grid only has room for dots there). */

import type { ReactElement } from "react";

import type { CalendarEvent } from "../../api/eventApi";
import { formatDayHeading, formatTime } from "../../utils/calendarDates";
import { AddButton } from "../ui/AddButton";
import { DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { answerWord, eventToneClassName } from "./eventTone";

interface DayAgendaProps {
  dayKey: string;
  events: CalendarEvent[];
  /** False while the month loads or when it failed: "no events" is then not known. */
  isKnown: boolean;
  canCreate: boolean;
  onCreate: () => void;
  onOpenEvent: (event: CalendarEvent) => void;
}

export function DayAgenda(props: DayAgendaProps): ReactElement {
  const { dayKey, events, isKnown, canCreate, onCreate, onOpenEvent } = props;
  return (
    <section className={`flex flex-col gap-3 min-[900px]:hidden ${GLASS_CARD_CLASS}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{formatDayHeading(dayKey)}</h2>
        {canCreate && (
          <AddButton label="New event on this day" onClick={onCreate}>
            Event
          </AddButton>
        )}
      </div>

      {isKnown && events.length === 0 && <p className={DARK_MUTED_TEXT_CLASS}>No events this day.</p>}
      {events.map((event) => {
        const answer = answerWord(event);
        return (
          <button
            key={event.id}
            type="button"
            onClick={() => onOpenEvent(event)}
            className={`flex min-h-11 flex-wrap items-center gap-x-3 rounded-xl px-3 py-2 text-start font-bold ${DARK_FOCUS_RING_CLASS} ${eventToneClassName(event)}`}
          >
            <span>{formatTime(event.start)}</span>
            <bdi className="min-w-0 flex-1 [overflow-wrap:anywhere]">{event.title}</bdi>
            {answer && <span className="text-xs">{answer}</span>}
          </button>
        );
      })}
    </section>
  );
}
