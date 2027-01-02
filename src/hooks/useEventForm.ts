/** What the event form holds, its checks, who may be invited, and saving. */

import { useEffect, useState } from "react";
import type { FormEvent } from "react";

import type { AudienceOptions, CalendarEvent, EventInput } from "../api/eventApi";
import { createEvent, getAudienceOptions, updateEvent } from "../api/eventApi";
import { combineDateAndTime, minutesBetween, shiftTime, toDateKey, toTimeInput } from "../utils/calendarDates";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

const DEFAULT_START_TIME = "09:00";
const DEFAULT_DURATION_MINUTES = 60;

export type OptionsState =
  { status: "loading" } | { status: "error"; message: string } | { status: "ready"; options: AudienceOptions };
export type SaveState = { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

/** The typed values, as the inputs hold them. */
export interface EventValues {
  title: string;
  description: string;
  address: string;
  mapsUrl: string;
  day: string;
  startTime: string;
  endTime: string;
}

export interface EventForm {
  values: EventValues;
  setValue: (name: keyof EventValues, value: string) => void;
  teamIds: Set<number>;
  memberIds: Set<number>;
  toggleTeam: (teamId: number) => void;
  toggleMember: (membershipId: number) => void;
  optionsState: OptionsState;
  retryOptions: () => void;
  saveState: SaveState;
  hasAudience: boolean;
  canSubmit: boolean;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function initialValues(event: CalendarEvent | null, defaultDay: string): EventValues {
  const start = event ? new Date(event.start) : null;
  return {
    title: event?.title ?? "",
    description: event?.description ?? "",
    address: event?.address ?? "",
    mapsUrl: event?.google_maps_url ?? "",
    day: start ? toDateKey(start) : defaultDay,
    startTime: start ? toTimeInput(start) : DEFAULT_START_TIME,
    endTime: event
      ? toTimeInput(new Date(event.end))
      : shiftTime(DEFAULT_START_TIME, DEFAULT_DURATION_MINUTES),
  };
}

function toggled(current: Set<number>, id: number): Set<number> {
  const next = new Set(current);
  if (!next.delete(id)) next.add(id);
  return next;
}

/** Who the viewer may invite - a coach only gets their own teams and players. */
function useAudienceOptions(subdomain: string): { optionsState: OptionsState; retryOptions: () => void } {
  const [optionsState, setOptionsState] = useState<OptionsState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getAudienceOptions(subdomain)
      .then((options) => {
        if (!cancelled) setOptionsState({ status: "ready", options });
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        const message = toErrorMessage(error, "Could not load who you can invite.");
        logger.error("Failed to load the audience options", { error: message });
        setOptionsState({ status: "error", message });
      });
    return () => {
      cancelled = true;
    };
  }, [subdomain, attempt]);

  function retryOptions(): void {
    setOptionsState({ status: "loading" });
    setAttempt((value) => value + 1);
  }

  return { optionsState, retryOptions };
}

/**
 * Keep the event form.
 *
 * @param subdomain - The academy's subdomain.
 * @param event - The event being edited, or null for a new one.
 * @param defaultDay - The day ("YYYY-MM-DD") a new event starts on.
 * @param onSaved - Called once the server has accepted the event.
 * @returns The values, the audience and what the form's controls do.
 */
export function useEventForm(
  subdomain: string,
  event: CalendarEvent | null,
  defaultDay: string,
  onSaved: () => void,
): EventForm {
  const [values, setValues] = useState(() => initialValues(event, defaultDay));
  const [teamIds, setTeamIds] = useState<Set<number>>(() => new Set(event?.teams.map((team) => team.id)));
  const [memberIds, setMemberIds] = useState<Set<number>>(() => new Set(event?.invitees.map((member) => member.id)));
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });
  const { optionsState, retryOptions } = useAudienceOptions(subdomain);

  /** Moving the start carries the end along, so the event keeps its length. */
  function setValue(name: keyof EventValues, value: string): void {
    setValues((current) => {
      if (name !== "startTime") return { ...current, [name]: value };
      const length = minutesBetween(current.startTime, current.endTime);
      const endTime = shiftTime(value, length > 0 ? length : DEFAULT_DURATION_MINUTES);
      return { ...current, startTime: value, endTime };
    });
  }

  function handleSubmit(submitEvent: FormEvent<HTMLFormElement>): void {
    submitEvent.preventDefault();
    const start = combineDateAndTime(values.day, values.startTime);
    const end = combineDateAndTime(values.day, values.endTime);
    if (end <= start) {
      setSaveState({ status: "error", message: "The end time must be after the start time." });
      return;
    }

    const data: EventInput = {
      title: values.title.trim(),
      description: values.description.trim(),
      address: values.address.trim(),
      google_maps_url: values.mapsUrl.trim(),
      start: start.toISOString(),
      end: end.toISOString(),
      team_ids: Array.from(teamIds),
      invitee_ids: Array.from(memberIds),
    };
    setSaveState({ status: "saving" });
    const request = event ? updateEvent(subdomain, event.id, data) : createEvent(subdomain, data);
    request
      .then(() => onSaved())
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not save that event.");
        logger.error("Failed to save an event", { error: message });
        setSaveState({ status: "error", message });
      });
  }

  const hasAudience = teamIds.size + memberIds.size > 0;
  return {
    values,
    setValue,
    teamIds,
    memberIds,
    toggleTeam: (teamId) => setTeamIds((current) => toggled(current, teamId)),
    toggleMember: (membershipId) => setMemberIds((current) => toggled(current, membershipId)),
    optionsState,
    retryOptions,
    saveState,
    hasAudience,
    canSubmit: values.title.trim() !== "" && values.day !== "" && hasAudience && saveState.status !== "saving",
    handleSubmit,
  };
}
