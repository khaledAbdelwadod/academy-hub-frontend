/** The month grid on dark glass: a weekday header row and one cell per day. */

import type { ReactElement } from "react";

import type { CalendarEvent } from "../../api/eventApi";
import { buildMonthGrid, getWeekdayLabels, toDateKey } from "../../utils/calendarDates";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";
import { DayCell } from "./DayCell";

interface MonthCalendarProps {
  year: number;
  /** Month index, 0-11. */
  month: number;
  /** Events grouped under their local "YYYY-MM-DD" start day. */
  eventsByDay: Map<string, CalendarEvent[]>;
  selectedDay: string;
  /** False while the month loads or when it failed. */
  isKnown: boolean;
  canCreate: boolean;
  onSelectDay: (dayKey: string) => void;
  onCreateOnDay: (dayKey: string) => void;
  onOpenEvent: (event: CalendarEvent) => void;
}

export function MonthCalendar(props: MonthCalendarProps): ReactElement {
  const { year, month, eventsByDay, selectedDay, canCreate } = props;
  const todayKey = toDateKey(new Date());

  return (
    <div className={`rounded-[22px] p-0.5 min-[900px]:p-2 ${DARK_GLASS_CLASS}`}>
      <div aria-hidden="true" className="grid grid-cols-7 py-2 text-center text-xs font-bold uppercase text-white/70">
        {getWeekdayLabels().map((label) => (
          <div key={label}>{label}</div>
        ))}
      </div>
      <div className="grid grid-cols-7">
        {buildMonthGrid(year, month).map((day) => {
          const dayKey = toDateKey(day);
          return (
            <DayCell
              key={dayKey}
              day={day}
              dayKey={dayKey}
              isCurrentMonth={day.getMonth() === month}
              isToday={dayKey === todayKey}
              isSelected={dayKey === selectedDay}
              events={eventsByDay.get(dayKey) ?? []}
              isKnown={props.isKnown}
              canCreate={canCreate}
              onSelect={() => props.onSelectDay(dayKey)}
              onCreate={() => props.onCreateOnDay(dayKey)}
              onOpenEvent={props.onOpenEvent}
            />
          );
        })}
      </div>
    </div>
  );
}
