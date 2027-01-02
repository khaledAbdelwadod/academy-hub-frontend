/** The addresses of the Events pages, and what they hand to each other. */

import { toDateKey } from "../../utils/calendarDates";
import { PAGE_CARDS } from "../cards/cardCatalog";

export const EVENTS_PATH = PAGE_CARDS.events.path;
export const NEW_EVENT_PATH = `${EVENTS_PATH}/new`;

export function eventPath(eventId: number): string {
  return `${EVENTS_PATH}/${eventId}`;
}

export function editEventPath(eventId: number): string {
  return `${eventPath(eventId)}/edit`;
}

/** The month the calendar shows and the day chosen in it ("YYYY-MM-DD"; it may be a neighbouring month's). */
export interface CalendarView {
  year: number;
  /** Month index, 0-11. */
  month: number;
  day: string;
}

const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const LAST_MONTH = 11;

/** The view of the month a day is in, with that day chosen. */
export function viewOfDay(date: Date): CalendarView {
  return { year: date.getFullYear(), month: date.getMonth(), day: toDateKey(date) };
}

function field(state: unknown, name: string): unknown {
  return typeof state === "object" && state !== null ? (state as Record<string, unknown>)[name] : undefined;
}

/**
 * A day key from navigation state, such as the day a new event starts on.
 *
 * @param state - The raw `location.state`, which the router types loosely.
 * @returns The day, or today when there is none.
 */
export function readDay(state: unknown): string {
  const day = field(state, "day");
  return typeof day === "string" && DAY_KEY.test(day) ? day : toDateKey(new Date());
}

/**
 * Read the calendar's remembered view from the history entry.
 *
 * @param state - The raw `location.state`.
 * @returns The view, or this month with today chosen when there is none.
 */
export function readCalendarView(state: unknown): CalendarView {
  const view = field(state, "view");
  const year = field(view, "year");
  const month = field(view, "month");
  if (typeof year !== "number" || !Number.isInteger(year)) return viewOfDay(new Date());
  if (typeof month !== "number" || !Number.isInteger(month) || month < 0 || month > LAST_MONTH) {
    return viewOfDay(new Date());
  }
  return { year, month, day: readDay(view) };
}
