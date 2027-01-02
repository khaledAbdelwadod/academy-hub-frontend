/** The Events page: a month calendar of the academy's events, visible to every member. */

import { useMemo, useState } from "react";
import type { ReactElement } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import type { CalendarEvent } from "../api/eventApi";
import { CalendarToolbar } from "../components/events/CalendarToolbar";
import { DayAgenda } from "../components/events/DayAgenda";
import { eventPath, NEW_EVENT_PATH, readCalendarView, viewOfDay } from "../components/events/eventNavigation";
import { MonthCalendar } from "../components/events/MonthCalendar";
import { DARK_MUTED_TEXT_CLASS } from "../components/ui/darkGlass";
import { ErrorBox } from "../components/ui/DarkStatus";
import { PAGE_CLASS } from "../components/ui/darkStyles";
import { useMonthEvents } from "../hooks/useMonthEvents";
import { formatMonthTitle, toDateKey } from "../utils/calendarDates";
import { FROM_LIST_STATE } from "../utils/linkState";
import { getAcademySubdomain } from "../utils/subdomain";

function groupByDay(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
  const groups = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const key = toDateKey(new Date(event.start));
    groups.set(key, [...(groups.get(key) ?? []), event]);
  }
  return groups;
}

/** Today when the month is the current one, otherwise the 1st - the day chosen when a month opens. */
function defaultDayFor(year: number, month: number): string {
  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
  return toDateKey(isCurrentMonth ? today : new Date(year, month, 1));
}

interface CalendarProps {
  subdomain: string;
  /** True for the academy's manager, admin, and coaches - the roles that may create events. */
  canCreate: boolean;
}

/** The page for one academy. */
function Calendar({ subdomain, canCreate }: CalendarProps): ReactElement {
  const navigate = useNavigate();
  const location = useLocation();
  const [view, setView] = useState(() => readCalendarView(location.state));
  const { events, isLoading, error, reload } = useMonthEvents(subdomain, view.year, view.month);
  const eventsByDay = useMemo(() => groupByDay(events), [events]);

  function showMonth(year: number, month: number): void {
    const shown = new Date(year, month, 1);
    const day = defaultDayFor(shown.getFullYear(), shown.getMonth());
    setView({ year: shown.getFullYear(), month: shown.getMonth(), day });
  }

  /** Remember where the calendar is on its own history entry, then open the page, so Back returns here. */
  function openPage(path: string, day: string): void {
    void navigate(location.pathname, { replace: true, state: { view: { ...view, day } } });
    void navigate(path, { state: { ...FROM_LIST_STATE, day } });
  }

  const newEvent = (day: string): void => openPage(NEW_EVENT_PATH, day);
  const openEvent = (event: CalendarEvent): void => openPage(eventPath(event.id), view.day);

  return (
    <div className={PAGE_CLASS}>
      <CalendarToolbar
        title={formatMonthTitle(view.year, view.month)}
        canCreate={canCreate}
        onPrevious={() => showMonth(view.year, view.month - 1)}
        onNext={() => showMonth(view.year, view.month + 1)}
        onToday={() => setView(viewOfDay(new Date()))}
        onNewEvent={() => newEvent(view.day)}
      />
      {isLoading && (
        <p role="status" className={`text-center text-sm ${DARK_MUTED_TEXT_CLASS}`}>
          Loading events…
        </p>
      )}
      {error && !isLoading && <ErrorBox message={error} onRetry={reload} />}
      <MonthCalendar
        year={view.year}
        month={view.month}
        eventsByDay={eventsByDay}
        selectedDay={view.day}
        isKnown={!isLoading && !error}
        canCreate={canCreate}
        onSelectDay={(day) => setView((current) => ({ ...current, day }))}
        onCreateOnDay={newEvent}
        onOpenEvent={openEvent}
      />
      <DayAgenda
        dayKey={view.day}
        events={eventsByDay.get(view.day) ?? []}
        isKnown={!isLoading && !error}
        canCreate={canCreate}
        onCreate={() => newEvent(view.day)}
        onOpenEvent={openEvent}
      />
    </div>
  );
}

/**
 * The Events page of the academy whose address this is.
 *
 * @param props - Whether the viewer may create events.
 * @returns The page, or nothing off an academy address.
 */
export function EventsPage({ canCreate }: { canCreate: boolean }): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <Calendar subdomain={subdomain} canCreate={canCreate} /> : null;
}
