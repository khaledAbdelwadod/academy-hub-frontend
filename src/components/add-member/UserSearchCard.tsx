/** One person found by the Add member search: who they are here, and the button that fits. */

import { useEffect, useRef } from "react";
import type { ReactElement, RefObject } from "react";
import { Link } from "react-router-dom";

import type { UserSearchCard as SearchedPerson } from "../../api/addMemberApi";
import type { AddOrInvite, AddResult } from "../../hooks/useAddOrInvite";
import { MEMBER_STATUS_LABELS } from "../../utils/memberLabels";
import { PAGE_CARDS } from "../cards";
import {
  CHIP_CLASS,
  MemberContacts,
  PERSON_CARD_CLASS,
  PersonCardSummary,
  STATUS_CHIP_CLASSES,
} from "../members";
import { ApplicantFacts } from "../requests/RequestDetails";
import { DARK_ERROR_CLASS, DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";

const BUTTON_CLASS = `flex h-11 flex-1 items-center justify-center rounded-full border text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`;
// Near-black on mint: white on mint is hard to read (decision 0049).
const PRIMARY_CLASS = `${BUTTON_CLASS} border-mint bg-mint text-neutral-950 enabled:hover:bg-mint/85`;
const SECONDARY_CLASS = `${BUTTON_CLASS} border-white/25 bg-white/10 text-white hover:bg-white/20`;

/** The person's standing here, or nothing for a stranger. */
type Standing = SearchedPerson["membership_status"];

/** The status chip; a stranger has none. */
function StandingChip({ standing }: { standing: Standing }): ReactElement | null {
  if (standing === null) return null;
  const colour = standing === "active" ? "border-white/15 bg-white/10" : STATUS_CHIP_CLASSES[standing];
  return (
    <p className="px-1">
      <span className={`${CHIP_CLASS} ${colour}`}>
        {standing === "active" ? "Member" : MEMBER_STATUS_LABELS[standing]}
      </span>
    </p>
  );
}

interface CardActionProps {
  person: SearchedPerson;
  standing: Standing;
  actions: AddOrInvite;
}

/** "Invite" for a stranger, "Add" for a suspended person, the link for a request; others have no button. */
function CardAction({ person, standing, actions }: CardActionProps): ReactElement | null {
  if (standing === "requested") {
    return (
      <Link to={PAGE_CARDS["membership-requests"].path} className={SECONDARY_CLASS}>
        {PAGE_CARDS["membership-requests"].label}
      </Link>
    );
  }
  if (standing !== null && standing !== "suspended") return null;

  const label = standing === null ? "Invite" : "Add";
  const act = standing === null ? actions.invite : actions.add;
  return (
    <button
      type="button"
      aria-label={`${label} ${person.first_name} ${person.last_name}`}
      disabled={actions.busyIds.has(person.id)}
      onClick={() => act(person)}
      className={PRIMARY_CLASS}
    >
      {label}
    </button>
  );
}

interface PersonDetailsProps {
  person: SearchedPerson;
  standing: Standing;
  isEager: boolean;
}

/** The picture with the name, standing, contacts and, when not hidden, gender and birth date. */
function PersonDetails({ person, standing, isEager }: PersonDetailsProps): ReactElement {
  return (
    <PersonCardSummary avatar={person.avatar} isEager={isEager}>
      <h2 className="px-1 text-base font-bold leading-6 [overflow-wrap:anywhere] sm:text-lg">
        <bdi>
          {person.first_name} {person.last_name}
        </bdi>
      </h2>
      <StandingChip standing={standing} />
      <MemberContacts phone={person.phone} email={person.email} asText={person.details_hidden} />
      {(person.gender || person.date_of_birth) && (
        <ApplicantFacts gender={person.gender ?? ""} date_of_birth={person.date_of_birth ?? ""} />
      )}
    </PersonCardSummary>
  );
}

/**
 * Keep the keyboard's place when a card's button goes after it worked: focus moves to the card. A card
 * drawn again while the manager types keeps its hands off, because focus is then in the search box.
 */
function useFocusOnResult(result: AddResult | undefined): RefObject<HTMLElement | null> {
  const cardRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (result && document.activeElement === document.body) cardRef.current?.focus();
  }, [result]);
  return cardRef;
}

interface UserSearchCardProps {
  person: SearchedPerson;
  actions: AddOrInvite;
  /** True for a card at the top of the list, whose picture loads at once. */
  isEager: boolean;
}

/**
 * The person's card, with the last failure and the button at the bottom.
 *
 * @param props - The person, the page's actions and whether to load the picture at once.
 * @returns The list item.
 */
export function UserSearchCard({ person, actions, isEager }: UserSearchCardProps): ReactElement {
  const result = actions.results[person.id];
  const standing: Standing =
    result === "member" ? "active" : (result ?? person.membership_status);
  const error = actions.errors[person.id];
  const cardRef = useFocusOnResult(result);
  const hasButton = standing === null || standing === "suspended" || standing === "requested";

  return (
    <li className="flex min-w-0">
      <article
        ref={cardRef}
        tabIndex={-1}
        aria-busy={actions.busyIds.has(person.id)}
        className={`flex flex-col ${PERSON_CARD_CLASS} ${DARK_FOCUS_RING_CLASS}`}
      >
        <div className="flex flex-1">
          <PersonDetails person={person} standing={standing} isEager={isEager} />
        </div>
        <p role="status" className="sr-only">
          {result && `${person.first_name} ${person.last_name}: ${result === "member" ? "Member" : "Invited"}`}
        </p>
        {(hasButton || error) && (
          <div className="flex flex-col gap-2 border-t border-white/10 p-3">
            {error && (
              <p role="alert" className={`text-sm ${DARK_ERROR_CLASS}`}>
                {error}
              </p>
            )}
            <div className="flex gap-2">
              <CardAction person={person} standing={standing} actions={actions} />
            </div>
          </div>
        )}
      </article>
    </li>
  );
}
