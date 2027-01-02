/** One event's page: what it is, the viewer's answer, and - for those allowed - the responses, Edit and Delete. */

import { useEffect, useMemo } from "react";
import type { ReactElement } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import type { CalendarEvent } from "../api/eventApi";
import { EventAnswers } from "../components/events/EventAnswers";
import { EventDetails } from "../components/events/EventDetails";
import { editEventPath, EVENTS_PATH, viewOfDay } from "../components/events/eventNavigation";
import { ErrorBox, LoadingCards } from "../components/ui/DarkStatus";
import { GLASS_CARD_CLASS, PAGE_CLASS } from "../components/ui/darkStyles";
import { useEvent } from "../hooks/useEvent";
import { useLeavePage } from "../hooks/useLeavePage";
import { FROM_LIST_STATE, parseId } from "../utils/linkState";
import { getAcademySubdomain } from "../utils/subdomain";
import { useShellContext } from "./shellContext";

interface LoadedProps {
  subdomain: string;
  event: CalendarEvent;
  onChanged: (updated: CalendarEvent) => void;
}

function Loaded({ subdomain, event, onChanged }: LoadedProps): ReactElement {
  const navigate = useNavigate();
  // Without a calendar to step back to (a notification, say), deleting leads to the event's own day.
  const calendarState = useMemo(() => ({ view: viewOfDay(new Date(event.start)) }), [event.start]);
  const leave = useLeavePage(EVENTS_PATH, calendarState);

  function edit(): void {
    void navigate(editEventPath(event.id), { state: FROM_LIST_STATE });
  }

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
      <EventDetails event={event} />
      <EventAnswers subdomain={subdomain} event={event} onChanged={onChanged} onEdit={edit} onDeleted={leave} />
    </div>
  );
}

/** The page for one event of one academy. */
function OneEvent({ subdomain, eventId }: { subdomain: string; eventId: number | null }): ReactElement {
  const { state, retry, replace } = useEvent(subdomain, eventId);
  const { pathname } = useLocation();
  const { setPageTitle } = useShellContext();

  useEffect(() => {
    setPageTitle({ path: pathname, title: "Event" });
  }, [pathname, setPageTitle]);

  function content(): ReactElement {
    if (state.status === "loading") return <LoadingCards label="Loading event…" />;
    if (state.status === "error") return <ErrorBox message={state.message} onRetry={retry} />;
    if (state.status === "not-found") {
      return (
        <p role="alert" className={`py-8 text-center ${GLASS_CARD_CLASS}`}>
          Event not found
        </p>
      );
    }
    return <Loaded subdomain={subdomain} event={state.event} onChanged={replace} />;
  }

  return <div className={PAGE_CLASS}>{content()}</div>;
}

export function EventPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  const eventId = parseId(useParams().eventId);
  return subdomain ? <OneEvent key={eventId} subdomain={subdomain} eventId={eventId} /> : null;
}
