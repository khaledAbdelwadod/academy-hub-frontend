/** The event form as a page: /events/new adds an event, /events/:eventId/edit changes one. */

import { useEffect } from "react";
import type { ReactElement } from "react";
import { Navigate, useLocation, useParams } from "react-router-dom";

import { EventForm } from "../components/events/EventForm";
import { eventPath, EVENTS_PATH, readDay } from "../components/events/eventNavigation";
import { ErrorBox, LoadingCards } from "../components/ui/DarkStatus";
import { GLASS_CARD_CLASS, PAGE_CLASS } from "../components/ui/darkStyles";
import { useEvent } from "../hooks/useEvent";
import { useLeavePage } from "../hooks/useLeavePage";
import { parseId } from "../utils/linkState";
import { getAcademySubdomain } from "../utils/subdomain";
import { useShellContext } from "./shellContext";

/** The page for a new event, starting on the day it was opened from. */
function NewEvent({ subdomain }: { subdomain: string }): ReactElement {
  const { state } = useLocation();
  const leave = useLeavePage(EVENTS_PATH);

  return (
    <div className={PAGE_CLASS}>
      <EventForm subdomain={subdomain} event={null} defaultDay={readDay(state)} onSaved={leave} onCancel={leave} />
    </div>
  );
}

/** The page for one existing event. */
function EditEvent({ subdomain, eventId }: { subdomain: string; eventId: number | null }): ReactElement {
  const { state, retry } = useEvent(subdomain, eventId);
  const leave = useLeavePage(eventId === null ? EVENTS_PATH : eventPath(eventId));
  const { pathname, state: linkState } = useLocation();
  const { setPageTitle } = useShellContext();

  useEffect(() => {
    setPageTitle({ path: pathname, title: "Edit event" });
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
    const { event } = state;
    // Only those who may edit get the form; the server refuses the others anyway.
    if (!event.can_edit) return <Navigate to={eventPath(event.id)} replace state={linkState} />;
    return (
      <EventForm
        subdomain={subdomain}
        event={event}
        defaultDay={readDay(linkState)}
        onSaved={leave}
        onCancel={leave}
      />
    );
  }

  return <div className={PAGE_CLASS}>{content()}</div>;
}

export function NewEventPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <NewEvent subdomain={subdomain} /> : null;
}

export function EditEventPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  const eventId = parseId(useParams().eventId);
  return subdomain ? <EditEvent key={eventId} subdomain={subdomain} eventId={eventId} /> : null;
}
