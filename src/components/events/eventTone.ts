/** How an event looks on the calendar, by the viewer's own answer to it, and the words for that answer. */

import type { CalendarEvent, ResponseState } from "../../api/eventApi";

/** Accepted is solid green, declined is crossed out, and everything else (not answered, organiser) is outlined. */
export function eventToneClassName(event: CalendarEvent): string {
  if (event.my_response === "declined") return "border border-white/15 bg-white/5 text-white/60 line-through";
  if (event.my_response === "accepted") return "border border-mint bg-mint text-neutral-950";
  return "border border-mint bg-mint/20 text-white";
}

const ANSWER_WORDS: Record<ResponseState, string> = {
  accepted: "Accepted",
  declined: "Declined",
  pending: "Not answered",
};

/** The viewer's answer in a word, or null when they are not invited: colour alone must not carry it. */
export function answerWord(event: CalendarEvent): string | null {
  return event.my_response === null ? null : ANSWER_WORDS[event.my_response];
}
