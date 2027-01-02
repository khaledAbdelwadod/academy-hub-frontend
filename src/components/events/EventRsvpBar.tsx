/** Accept / Decline buttons for an invitee, showing which answer they've given. */

import type { ReactElement } from "react";

import type { ResponseState } from "../../api/eventApi";
import {
  DANGER_BUTTON_CLASS,
  GLASS_CARD_CLASS,
  MINT_BUTTON_CLASS,
  OUTLINE_BUTTON_CLASS,
} from "../ui/darkStyles";

interface EventRsvpBarProps {
  current: ResponseState;
  disabled: boolean;
  onRespond: (status: "accepted" | "declined") => void;
}

const ANSWER_TEXT: Record<ResponseState, string> = {
  accepted: "You accepted",
  declined: "You declined",
  pending: "You haven't answered yet",
};

export function EventRsvpBar({ current, disabled, onRespond }: EventRsvpBarProps): ReactElement {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${GLASS_CARD_CLASS}`}>
      <p role="status" className="font-bold">
        {ANSWER_TEXT[current]}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          aria-pressed={current === "accepted"}
          disabled={disabled}
          onClick={() => onRespond("accepted")}
          className={current === "accepted" ? MINT_BUTTON_CLASS : OUTLINE_BUTTON_CLASS}
        >
          Accept
        </button>
        <button
          type="button"
          aria-pressed={current === "declined"}
          disabled={disabled}
          onClick={() => onRespond("declined")}
          className={current === "declined" ? DANGER_BUTTON_CLASS : OUTLINE_BUTTON_CLASS}
        >
          Decline
        </button>
      </div>
    </div>
  );
}
