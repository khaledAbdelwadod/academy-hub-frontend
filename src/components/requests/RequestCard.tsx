/** One pending join request: who is asking, their form answers, and Approve / Reject. */

import type { ReactElement } from "react";

import type { JoinRequestAnswerEntry, ManagerMembershipRequestRow } from "../../api/managerMembershipRequestsApi";
import type { RequestActions } from "../../hooks/useRequestActions";
import { MemberContacts, PERSON_CARD_CLASS, PersonCardSummary } from "../members";
import { DARK_ERROR_CLASS, DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { ApplicantFacts, RequestedWhen } from "./RequestDetails";

const BUTTON_CLASS = `h-11 flex-1 rounded-full border text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`;
const APPROVE_CLASS = `${BUTTON_CLASS} border-mint bg-mint text-white enabled:hover:bg-mint/85`;
const REJECT_CLASS = `${BUTTON_CLASS} border-red-300/70 bg-red-500/10 text-red-200 enabled:hover:bg-red-500/25`;

/** The join form's questions with this applicant's answers; unanswered ones are left out. */
function Answers({ answers }: { answers: JoinRequestAnswerEntry[] }): ReactElement | null {
  const answered = answers.filter((entry) => entry.answer.trim() !== "");
  if (answered.length === 0) return null;

  return (
    <dl className="flex flex-col gap-1.5 border-t border-white/10 px-3 py-2.5 text-sm [overflow-wrap:anywhere]">
      {answered.map((entry) => (
        <div key={entry.field_id}>
          <dt className="inline text-white/70">
            <bdi>{entry.label}</bdi>:{" "}
          </dt>
          <dd className="inline whitespace-pre-line">
            <bdi>{entry.answer}</bdi>
          </dd>
        </div>
      ))}
    </dl>
  );
}

interface RequestCardProps {
  request: ManagerMembershipRequestRow;
  actions: RequestActions;
  /** True for a card at the top of the list, whose picture loads at once. */
  isEager: boolean;
}

/**
 * The picture with the name, request age, phone, email, gender and birth date beside it; the answers under
 * them; and the two buttons at the bottom, with the last failure above them.
 *
 * @param props - The request, the card's actions and whether to load the picture at once.
 * @returns The list item.
 */
export function RequestCard({ request, actions, isEager }: RequestCardProps): ReactElement {
  const fullName = `${request.first_name} ${request.last_name}`;
  const isBusy = actions.busyIds.has(request.id);
  const error = actions.errors[request.id];

  return (
    <li className="flex min-w-0">
      <article aria-busy={isBusy} className={`flex flex-col ${PERSON_CARD_CLASS}`}>
        <div className="flex border-b border-white/10">
          <PersonCardSummary avatar={request.avatar} isEager={isEager}>
            <h2 className="px-1 text-base font-bold leading-6 [overflow-wrap:anywhere] sm:text-lg">
              <bdi>{fullName}</bdi>
            </h2>
            <RequestedWhen joinedAt={request.joined_at} />
            <MemberContacts phone={request.phone} email={request.email} />
            <ApplicantFacts gender={request.gender} date_of_birth={request.date_of_birth} />
          </PersonCardSummary>
        </div>
        <Answers answers={request.answers} />
        <div className="mt-auto flex flex-col gap-2 p-3">
          {error && (
            <p role="alert" className={`text-sm ${DARK_ERROR_CLASS}`}>
              {error}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              aria-label={`Approve ${fullName}`}
              disabled={isBusy}
              onClick={() => actions.approve(request)}
              className={APPROVE_CLASS}
            >
              Approve
            </button>
            <button
              type="button"
              aria-label={`Reject ${fullName}`}
              disabled={isBusy}
              onClick={() => actions.reject(request)}
              className={REJECT_CLASS}
            >
              Reject
            </button>
          </div>
        </div>
      </article>
    </li>
  );
}
