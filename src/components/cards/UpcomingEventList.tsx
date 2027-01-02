/** The Events window's content: the next three events, with their day and time. */

import type { ReactElement } from "react";

import type { CalendarEvent } from "../../api/eventApi";
import { useUpcomingEvents } from "../../hooks/useUpcomingEvents";
import type { UpcomingEvents } from "../../hooks/useUpcomingEvents";
import { formatDayLabel, formatTime, toDateKey } from "../../utils/calendarDates";
import { answerWord } from "../events/eventTone";
import { DARK_MUTED_TEXT_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";

const ROW_CLASS = `block w-full shrink-0 ${DARK_PANEL_CLASS} px-4! py-3!`;

/** "Today", "Tomorrow", or a short date such as "Sat, 9 Jan". */
function dayWord(iso: string): string {
  const key = toDateKey(new Date(iso));
  const now = new Date();
  if (key === toDateKey(now)) return "Today";
  if (key === toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))) return "Tomorrow";
  return formatDayLabel(key);
}

/** A declined event stays in the list, crossed out and said in a word, as on the calendar. */
function EventRow({ event }: { event: CalendarEvent }): ReactElement {
  const isDeclined = event.my_response === "declined";
  return (
    <span className={ROW_CLASS}>
      <span className={`block text-sm ${DARK_MUTED_TEXT_CLASS}`}>
        {dayWord(event.start)} · {formatTime(event.start)}
        {isDeclined && ` · ${answerWord(event)}`}{" "}
      </span>
      <bdi className={`block truncate text-lg font-bold ${isDeclined ? "text-white/60 line-through" : ""}`}>
        {event.title}
      </bdi>{" "}
    </span>
  );
}

/** Grey bars while loading, one line for no events or a failure, otherwise a row per event. */
function Content({ upcoming }: { upcoming: UpcomingEvents }): ReactElement {
  if (upcoming.status === "loading") {
    return (
      <>
        <span className="sr-only">Loading events</span>
        {[0, 1, 2].map((key) => (
          <span key={key} className="block h-16 w-full shrink-0 rounded-2xl bg-white/10 motion-safe:animate-pulse" />
        ))}
      </>
    );
  }
  if (upcoming.status === "error" || upcoming.events.length === 0) {
    return (
      <span className={`text-center ${ROW_CLASS}`}>
        {upcoming.status === "error" ? "Could not load events" : "No upcoming events"}{" "}
      </span>
    );
  }
  return (
    <>
      {upcoming.events.map((event) => (
        <EventRow key={event.id} event={event} />
      ))}
    </>
  );
}

/**
 * It sits inside the card's link, so it is built from spans and is read as part of the link's name.
 *
 * On a short screen the list shrinks and shows only the rows that fit whole, so "Open" is never cut off: a row
 * that doesn't fit wraps into a second column, which is outside the list and hidden.
 *
 * @param props - The academy's subdomain.
 * @returns The list.
 */
export function UpcomingEventList({ subdomain }: { subdomain: string }): ReactElement {
  const upcoming = useUpcomingEvents(subdomain);

  return (
    <span className="my-auto flex min-h-0 w-full max-w-md flex-col flex-wrap content-start justify-center gap-3 overflow-hidden py-3">
      <Content upcoming={upcoming} />
    </span>
  );
}
