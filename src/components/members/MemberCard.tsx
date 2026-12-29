/** One member of the academy as a dark glass card: the picture on the start side, the details beside it. */

import type { ReactElement } from "react";

import type { ManagerMemberRow } from "../../api/managerMembersApi";
import { MEMBER_ROLE_LABELS, MEMBER_STATUS_LABELS } from "../../utils/memberLabels";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { MemberActionsMenu } from "./MemberActionsMenu";
import type { MemberCardActions } from "./MemberActionsMenu";
import { MemberContacts } from "./MemberContacts";
import { PERSON_CARD_CLASS, PersonCardSummary } from "./PersonCardSummary";

export const CHIP_CLASS = "rounded-full border px-2.5 py-0.5 text-xs font-bold";

/** The colour of the status chip; an active member has none. */
export const STATUS_CHIP_CLASSES: Record<Exclude<ManagerMemberRow["status"], "active">, string> = {
  invited: "border-sun/60 bg-sun/15",
  requested: "border-sand/60 bg-sand/15",
  suspended: "border-coral/60 bg-coral/20",
};

/** The name, then the role chip and, when not active, the status chip. */
function MemberHeading({ member }: { member: ManagerMemberRow }): ReactElement {
  return (
    <div className="flex flex-col gap-1 px-1">
      {/* The end padding keeps the name clear of the menu button in the corner. */}
      <h2 className="pe-9 text-base font-bold leading-6 [overflow-wrap:anywhere] sm:text-lg">
        <bdi>
          {member.first_name} {member.last_name}
        </bdi>
      </h2>
      <p className="flex flex-wrap gap-1">
        <span className={`${CHIP_CLASS} border-white/15 bg-white/10 text-white/80`}>
          {MEMBER_ROLE_LABELS[member.role]}
        </span>
        {member.status !== "active" && (
          <span className={`${CHIP_CLASS} ${STATUS_CHIP_CLASSES[member.status]}`}>
            {MEMBER_STATUS_LABELS[member.status]}
          </span>
        )}
      </p>
    </div>
  );
}

interface MemberCardProps {
  member: ManagerMemberRow;
  actions: MemberCardActions;
  /** True for a card at the top of the list, whose picture loads at once. */
  isEager: boolean;
}

/** The one action on an invited person's card: nothing about an invitation can be changed. */
function CancelInvitation({ member, actions }: Omit<MemberCardProps, "isEager">): ReactElement {
  return (
    <div className="flex border-t border-white/10 p-3">
      <button
        type="button"
        aria-label={`Cancel invitation for ${member.first_name} ${member.last_name}`}
        disabled={actions.cancellingIds.has(member.id)}
        onClick={() => actions.cancelInvitation(member)}
        className={`h-11 flex-1 rounded-full border border-red-300/70 bg-red-500/10 text-base font-bold text-red-200 transition-colors enabled:hover:bg-red-500/25 disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`}
      >
        Cancel invitation
      </button>
    </div>
  );
}

/**
 * The picture; beside it the name, role, a status label when not active, phone and email; and the actions
 * menu in the top end corner. An invited person's contacts are plain text, and their card has a "Cancel
 * invitation" button instead of the menu.
 *
 * The list item is raised while its menu is open: each card's blur makes its own layer, so the menu
 * would otherwise slide under the next card.
 *
 * @param props - The member, the card's actions and whether to load the picture at once.
 * @returns The list item.
 */
export function MemberCard({ member, actions, isEager }: MemberCardProps): ReactElement {
  return (
    <li className="relative flex min-w-0 has-[[aria-expanded=true]]:z-20">
      <article className={`flex flex-col ${PERSON_CARD_CLASS}`}>
        <div className="flex flex-1">
          <PersonCardSummary avatar={member.avatar} isEager={isEager}>
            <MemberHeading member={member} />
            <MemberContacts phone={member.phone} email={member.email} asText={member.details_hidden} />
          </PersonCardSummary>
        </div>
        {member.details_hidden && <CancelInvitation member={member} actions={actions} />}
      </article>
      {!member.details_hidden && (
        <div className="absolute end-1 top-1">
          <MemberActionsMenu member={member} actions={actions} />
        </div>
      )}
    </li>
  );
}
