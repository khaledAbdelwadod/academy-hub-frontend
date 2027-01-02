/** The acting side of an event's page: the viewer's answer, everyone's answers, and Edit and Delete. */

import { useState } from "react";
import type { ReactElement } from "react";

import type { CalendarEvent } from "../../api/eventApi";
import { deleteEvent, respondToEvent } from "../../api/eventApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { DARK_ERROR_CLASS } from "../ui/darkGlass";
import { DANGER_BUTTON_CLASS, MINT_BUTTON_CLASS } from "../ui/darkStyles";
import { EventResponseRoster } from "./EventResponseRoster";
import { EventRsvpBar } from "./EventRsvpBar";

interface EventAnswersProps {
  subdomain: string;
  event: CalendarEvent;
  /** Called with the event's new state after the viewer changes their answer. */
  onChanged: (updated: CalendarEvent) => void;
  onEdit: () => void;
  onDeleted: () => void;
}

export function EventAnswers({ subdomain, event, onChanged, onEdit, onDeleted }: EventAnswersProps): ReactElement {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function run(action: () => Promise<void>, fallback: string): void {
    setIsBusy(true);
    setError(null);
    action()
      .catch((caught: unknown) => {
        const message = toErrorMessage(caught, fallback);
        logger.error("Event action failed", { eventId: event.id, error: message });
        setError(message);
      })
      .finally(() => setIsBusy(false));
  }

  function handleRespond(status: "accepted" | "declined"): void {
    run(() => respondToEvent(subdomain, event.id, status).then(onChanged), "Could not save your answer.");
  }

  function handleDelete(): void {
    if (!window.confirm(`Delete "${event.title}"? Everyone invited will be told it was cancelled.`)) return;
    run(() => deleteEvent(subdomain, event.id).then(onDeleted), "Could not delete that event.");
  }

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {event.my_response !== null && (
        <EventRsvpBar current={event.my_response} disabled={isBusy} onRespond={handleRespond} />
      )}
      {event.can_edit && <EventResponseRoster recipients={event.recipients} />}
      {error && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {error}
        </p>
      )}
      {event.can_edit && (
        <div className="flex gap-2">
          <button type="button" disabled={isBusy} onClick={handleDelete} className={`h-12 flex-1 ${DANGER_BUTTON_CLASS}`}>
            Delete
          </button>
          <button type="button" disabled={isBusy} onClick={onEdit} className={`h-12 flex-1 ${MINT_BUTTON_CLASS}`}>
            Edit
          </button>
        </div>
      )}
    </div>
  );
}
