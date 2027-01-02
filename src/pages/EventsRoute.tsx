/** Guards /events and the pages under it so only active members of that academy reach them. */

import type { ReactElement } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { EVENTS_PATH } from "../components/events/eventNavigation";
import { useAcademyMembership } from "../hooks/useAcademyMembership";
import { EditEventPage, NewEventPage } from "./EventFormPage";
import { EventPage } from "./EventPage";
import { EventsPage } from "./EventsPage";

/** Roles allowed to create events (a coach only for their own teams - the server enforces that). */
const EVENT_CREATOR_ROLES = ["manager", "admin", "coach"];

/** Draw the page for an active member, telling it whether they may create events. */
function EventsGuard({ page }: { page: (canCreate: boolean) => ReactElement }): ReactElement {
  const membership = useAcademyMembership();

  if (membership.status === "loading") {
    return <div className="min-h-full" />;
  }

  if (membership.status !== "ready" || !membership.membership.is_member) {
    return <Navigate to="/myaccount/home" replace />;
  }

  return page(membership.membership.roles.some((role) => EVENT_CREATOR_ROLES.includes(role)));
}

export function EventsRoute(): ReactElement {
  return <EventsGuard page={(canCreate) => <EventsPage canCreate={canCreate} />} />;
}

export function NewEventRoute(): ReactElement {
  return (
    <EventsGuard page={(canCreate) => (canCreate ? <NewEventPage /> : <Navigate to={EVENTS_PATH} replace />)} />
  );
}

export function EventRoute(): ReactElement {
  // Keyed on the navigation, so opening a notification for the event on screen loads it again.
  const { key } = useLocation();
  return <EventsGuard page={() => <EventPage key={key} />} />;
}

export function EditEventRoute(): ReactElement {
  return <EventsGuard page={() => <EditEventPage />} />;
}
