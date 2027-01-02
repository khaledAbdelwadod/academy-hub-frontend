/** One event, for its page and its edit form. */

import { useEffect, useState } from "react";

import { ApiError } from "../api/apiClient";
import { getEvent } from "../api/eventApi";
import type { CalendarEvent } from "../api/eventApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

const NOT_FOUND = 404;

export type EventState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  | { status: "ready"; event: CalendarEvent };

export interface LoadedEvent {
  state: EventState;
  /** Start over after an error. */
  retry: () => void;
  /** Swap in the event's new state (after an answer) without loading it again. */
  replace: (event: CalendarEvent) => void;
}

/**
 * Load one event.
 *
 * @param subdomain - The academy's subdomain.
 * @param eventId - The id from the address, or null when the address holds none.
 * @returns The state and the ways to retry and replace it.
 */
export function useEvent(subdomain: string, eventId: number | null): LoadedEvent {
  const [state, setState] = useState<EventState>(() =>
    eventId === null ? { status: "not-found" } : { status: "loading" },
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (eventId === null) return undefined;
    const controller = new AbortController();

    getEvent(subdomain, eventId, controller.signal)
      .then((event) => setState({ status: "ready", event }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        const message = toErrorMessage(error, "Could not load that event.");
        logger.error("Failed to load an event", { eventId, error: message });
        const isMissing = error instanceof ApiError && error.status === NOT_FOUND;
        setState(isMissing ? { status: "not-found" } : { status: "error", message });
      });
    return () => controller.abort();
  }, [subdomain, eventId, attempt]);

  function retry(): void {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return { state, retry, replace: (event) => setState({ status: "ready", event }) };
}
