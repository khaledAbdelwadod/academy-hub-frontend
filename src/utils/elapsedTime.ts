/** How long ago something was: a date as "3 days ago", and a birth date as an age in years. */

import { parseDateKey } from "./calendarDates";

const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const DAYS_PER_MONTH = 30;
const DAYS_PER_YEAR = 365;

/** English, like the rest of the signed-in app's words; "auto" says "today" and "yesterday". */
const RELATIVE_FORMAT = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/**
 * Say how long ago a moment was, counted in calendar days of the viewer's timezone.
 *
 * @param iso - An ISO date and time.
 * @param now - The current moment.
 * @returns "today", "yesterday", "3 days ago", "2 months ago", "last year" and so on.
 */
export function formatTimeAgo(iso: string, now: Date = new Date()): string {
  // Rounded because a day with a clock change is not exactly 24 hours; never negative if clocks differ.
  const days = Math.max(0, Math.round((startOfDay(now) - startOfDay(new Date(iso))) / MILLISECONDS_PER_DAY));
  if (days < DAYS_PER_MONTH) return RELATIVE_FORMAT.format(-days, "day");
  if (days < DAYS_PER_YEAR) return RELATIVE_FORMAT.format(-Math.floor(days / DAYS_PER_MONTH), "month");
  return RELATIVE_FORMAT.format(-Math.floor(days / DAYS_PER_YEAR), "year");
}

/**
 * The age in whole years of someone born on a day.
 *
 * @param birthDate - "YYYY-MM-DD".
 * @param now - The current moment.
 * @returns The number of birthdays passed.
 */
export function ageInYears(birthDate: string, now: Date = new Date()): number {
  const born = parseDateKey(birthDate);
  const years = now.getFullYear() - born.getFullYear();
  const hasHadBirthday =
    now.getMonth() > born.getMonth() || (now.getMonth() === born.getMonth() && now.getDate() >= born.getDate());
  return hasHadBirthday ? years : years - 1;
}
