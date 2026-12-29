/** Accepting or declining one invitation, and where that stands. */

import { useState } from "react";

import { ApiError } from "../api/apiClient";
import { acceptInvitation, declineInvitation } from "../api/invitationApi";
import { logger } from "../utils/logger";

const NOT_FOUND = 404;

export type InvitationAnswerState =
  | { status: "idle" | "accepting" | "accepted" | "declining" | "declined" | "gone" }
  | { status: "failed"; message: string };

/** What to do once an answer has been stored, or turns out to be impossible. */
export interface InvitationAnswerListeners {
  onAccepted?: (() => void) | undefined;
  onDeclined?: (() => void) | undefined;
  /** The invitation is no longer available. */
  onGone?: (() => void) | undefined;
}

export interface InvitationAnswerActions {
  state: InvitationAnswerState;
  accept: () => void;
  /** Decline after the person confirms. */
  decline: () => void;
}

interface Attempt {
  send: (id: number) => Promise<void>;
  busy: "accepting" | "declining";
  done: "accepted" | "declined";
  /** Shown when the server gave no answer to word it. */
  fallback: string;
  onDone: (() => void) | undefined;
}

/**
 * The answer to one invitation.
 *
 * @param invitationId - The invitation.
 * @param academyName - Named in the question before declining.
 * @param listeners - Called after an accept or decline, or when the invitation is found to be gone.
 * @returns Where the answer stands, and the two actions.
 */
export function useInvitationAnswer(
  invitationId: number,
  academyName: string,
  { onAccepted, onDeclined, onGone }: InvitationAnswerListeners,
): InvitationAnswerActions {
  const [state, setState] = useState<InvitationAnswerState>({ status: "idle" });

  async function run({ send, busy, done, fallback, onDone }: Attempt): Promise<void> {
    setState({ status: busy });
    try {
      await send(invitationId);
      logger.info("Invitation answered", { invitationId, answer: done });
      setState({ status: done });
      onDone?.();
    } catch (error) {
      if (error instanceof ApiError && error.status === NOT_FOUND) {
        logger.warn("Invitation no longer available", { invitationId });
        setState({ status: "gone" });
        onGone?.();
        return;
      }
      const message = error instanceof ApiError ? error.message : fallback;
      logger.error("Answering an invitation failed", { invitationId, error: message });
      setState({ status: "failed", message });
    }
  }

  return {
    state,
    accept: () =>
      void run({
        send: acceptInvitation,
        busy: "accepting",
        done: "accepted",
        fallback: "Could not accept the invitation.",
        onDone: onAccepted,
      }),
    decline: () => {
      if (!window.confirm(`Decline the invitation from ${academyName}?`)) return;
      void run({
        send: declineInvitation,
        busy: "declining",
        done: "declined",
        fallback: "Could not decline the invitation.",
        onDone: onDeclined,
      });
    },
  };
}
