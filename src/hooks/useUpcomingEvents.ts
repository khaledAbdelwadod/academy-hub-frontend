/** The next events, for the Events window of the card row. */

import { useEffect, useState } from "react";

import { listEvents } from "../api/eventApi";
import type { CalendarEvent } from "../api/eventApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

const DAYS_AHEAD = 60;
const SHOWN = 3;

export type UpcomingEvents =
  { status: "loading" } | { status: "error" } | { status: "ready"; events: CalendarEvent[] };

/**
 * Load the next three events the viewer can see that start within 60 days.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The events, earliest first, or whether they are loading or could not be loaded.
 */
export function useUpcomingEvents(subdomain: string): UpcomingEvents {
  const [state, setState] = useState<UpcomingEvents>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const now = new Date();
    // The range's end is not included, so it is the start of day 61: day 60 counts in full.
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + DAYS_AHEAD + 1);

    listEvents(subdomain, now, end)
      .then((events) => {
        if (!cancelled) setState({ status: "ready", events: events.slice(0, SHOWN) });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        logger.error("Failed to load upcoming events", { error: toErrorMessage(error, "Unknown error") });
        setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [subdomain]);

  return state;
}
