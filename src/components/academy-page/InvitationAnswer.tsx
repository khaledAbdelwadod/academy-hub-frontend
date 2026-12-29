/** The invitation's line ("Invited as <role>") with Accept and Decline, then what came of it. */

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";

import type { MyInvitation } from "../../api/invitationApi";
import { useInvitationAnswer } from "../../hooks/useInvitationAnswer";
import type {
  InvitationAnswerActions,
  InvitationAnswerListeners,
  InvitationAnswerState,
} from "../../hooks/useInvitationAnswer";
import { MEMBER_ROLE_LABELS } from "../../utils/memberLabels";
import { academyHomeUrl } from "../../utils/subdomain";
import { DARK_ERROR_CLASS, DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { BUTTON_CLASS, PRIMARY_BUTTON_CLASS } from "./actionStyles";

const DECLINE_CLASS = `${BUTTON_CLASS} border-red-300/70 bg-red-500/10 text-red-200 enabled:hover:bg-red-500/25`;

/** The line that takes the buttons' place once there is nothing left to answer. */
export const CLOSING_LINES = {
  declined: "Invitation declined.",
  gone: "This invitation is no longer available.",
};

/** The closing line of a state, if it has one. */
function closingLineFor(status: InvitationAnswerState["status"]): string | undefined {
  return status === "declined" || status === "gone" ? CLOSING_LINES[status] : undefined;
}

interface AnswerButtonsProps {
  answer: InvitationAnswerActions;
  academyName: string;
}

/** Accept and Decline, both off while one of them is under way. */
function AnswerButtons({ answer, academyName }: AnswerButtonsProps): ReactElement {
  const { status } = answer.state;
  const isBusy = status === "accepting" || status === "declining";
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        aria-label={`Accept invitation from ${academyName}`}
        disabled={isBusy}
        onClick={answer.accept}
        className={PRIMARY_BUTTON_CLASS}
      >
        {status === "accepting" ? "Accepting…" : "Accept"}
      </button>
      <button
        type="button"
        aria-label={`Decline invitation from ${academyName}`}
        disabled={isBusy}
        onClick={answer.decline}
        className={DECLINE_CLASS}
      >
        Decline
      </button>
    </div>
  );
}

interface InvitationAnswerProps extends InvitationAnswerListeners {
  invitation: Pick<MyInvitation, "id" | "role">;
  academy: { name: string; subdomain: string };
  /** Replaces the usual "Invited as <role>" line. */
  prompt?: string;
}

/**
 * The question and the answer to one invitation. When the buttons go, focus moves to what replaced them,
 * so the keyboard keeps its place.
 *
 * @param props - The invitation, the academy that sent it, and what to do after an answer.
 * @returns The block.
 */
export function InvitationAnswer(props: InvitationAnswerProps): ReactElement {
  const { invitation, academy, prompt, onAccepted, onDeclined, onGone } = props;
  const answer = useInvitationAnswer(invitation.id, academy.name, { onAccepted, onDeclined, onGone });
  const { state } = answer;
  const outcomeRef = useRef<HTMLDivElement>(null);
  const closingLine = closingLineFor(state.status);
  const isClosed = state.status === "accepted" || closingLine !== undefined;

  useEffect(() => {
    // No scrolling: a slow reply must not pull the card row back from the window the person moved to.
    if (isClosed && document.activeElement === document.body) outcomeRef.current?.focus({ preventScroll: true });
  }, [isClosed]);

  if (isClosed) {
    return (
      <div ref={outcomeRef} tabIndex={-1} className={`flex flex-col gap-3 rounded-lg ${DARK_FOCUS_RING_CLASS}`}>
        <p role="status" className="[overflow-wrap:anywhere]">
          {closingLine ?? (
            <>
              You joined <bdi>{academy.name}</bdi>.
            </>
          )}
        </p>
        {state.status === "accepted" && (
          <div className="flex">
            <a
              href={academyHomeUrl(academy.subdomain)}
              aria-label={`Open ${academy.name}`}
              className={PRIMARY_BUTTON_CLASS}
            >
              Open
            </a>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <p className={DARK_MUTED_TEXT_CLASS}>{prompt ?? `Invited as ${MEMBER_ROLE_LABELS[invitation.role]}`}</p>
      {state.status === "failed" && (
        <p role="alert" className={`text-sm ${DARK_ERROR_CLASS}`}>
          {state.message}
        </p>
      )}
      <AnswerButtons answer={answer} academyName={academy.name} />
    </div>
  );
}
