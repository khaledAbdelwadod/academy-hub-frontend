/** For an event's organiser/manager: who accepted, who declined, and who hasn't answered. */

import type { ReactElement } from "react";

import type { EventRecipient, ResponseState } from "../../api/eventApi";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { NameList } from "../ui/NameList";

interface EventResponseRosterProps {
  recipients: EventRecipient[];
}

const GROUPS: { status: ResponseState; label: string }[] = [
  { status: "accepted", label: "Accepted" },
  { status: "declined", label: "Declined" },
  { status: "pending", label: "No answer yet" },
];

export function EventResponseRoster({ recipients }: EventResponseRosterProps): ReactElement {
  return (
    <section className={`flex flex-col gap-2 [overflow-wrap:anywhere] ${GLASS_CARD_CLASS}`}>
      <h2 className={`text-xs font-bold uppercase tracking-wider ${DARK_MUTED_TEXT_CLASS}`}>Responses</h2>
      {recipients.length === 0 && <p className={DARK_MUTED_TEXT_CLASS}>Nobody is invited yet.</p>}
      {recipients.length > 0 &&
        GROUPS.map(({ status, label }) => {
          const names = recipients
            .filter((recipient) => recipient.status === status)
            .map((recipient) => `${recipient.first_name} ${recipient.last_name}`);
          return (
            <p key={status}>
              <span className="font-bold">
                {label} ({names.length})
              </span>
              {names.length > 0 && (
                <span className={DARK_MUTED_TEXT_CLASS}>
                  : <NameList names={names} />
                </span>
              )}
            </p>
          );
        })}
    </section>
  );
}
