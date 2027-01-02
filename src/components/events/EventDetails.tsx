/** What an event is: when, what, where, who is invited and who organises it. */

import type { ReactElement, ReactNode } from "react";

import type { CalendarEvent } from "../../api/eventApi";
import { formatEventWhen } from "../../utils/calendarDates";
import { DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { NameList } from "../ui/NameList";

function Section({ label, children }: { label: string; children: ReactNode }): ReactElement {
  return (
    <div className="flex flex-col gap-1">
      <h3 className={`text-xs font-bold uppercase tracking-wider ${DARK_MUTED_TEXT_CLASS}`}>{label}</h3>
      {children}
    </div>
  );
}

/** The event's address and/or map link; renders nothing when neither was set. */
function LocationSection({ event }: { event: CalendarEvent }): ReactElement | null {
  if (!event.address && !event.google_maps_url) return null;

  return (
    <Section label="Location">
      {event.address && (
        <p dir="auto" className="user-text whitespace-pre-line">
          {event.address}
        </p>
      )}
      {event.google_maps_url && (
        <a
          href={event.google_maps_url}
          target="_blank"
          rel="noopener noreferrer"
          className={`flex min-h-11 w-fit items-center rounded underline ${DARK_FOCUS_RING_CLASS}`}
        >
          Open in Google Maps
        </a>
      )}
    </Section>
  );
}

function audienceNames(event: CalendarEvent): string[] {
  const teams = event.teams.map((team) => `${team.name} (team)`);
  const members = event.invitees.map((member) => `${member.first_name} ${member.last_name}`);
  return [...teams, ...members];
}

export function EventDetails({ event }: { event: CalendarEvent }): ReactElement {
  return (
    <article className={`flex flex-col gap-4 [overflow-wrap:anywhere] ${GLASS_CARD_CLASS}`}>
      <h2 className="text-xl font-bold">
        <bdi>{event.title}</bdi>
      </h2>
      <p className="font-bold">{formatEventWhen(event.start, event.end)}</p>
      {event.description && (
        <p dir="auto" className="user-text whitespace-pre-line">
          {event.description}
        </p>
      )}
      <LocationSection event={event} />
      <Section label="Invited">
        <p>
          <NameList names={audienceNames(event)} />
        </p>
      </Section>
      <Section label="Organiser">
        <p>
          <bdi>
            {event.created_by.first_name} {event.created_by.last_name}
          </bdi>
        </p>
      </Section>
    </article>
  );
}
