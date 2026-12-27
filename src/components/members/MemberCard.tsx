/** One member of the academy as a dark glass card: the picture on the start side, the details beside it. */

import type { ReactElement } from "react";

import type { ManagerMemberRow } from "../../api/managerMembersApi";
import { MEMBER_ROLE_LABELS, MEMBER_STATUS_LABELS } from "../../utils/memberLabels";
import { PageCardIcon } from "../cards/pageCardIcons";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";
import { MemberActionsMenu } from "./MemberActionsMenu";
import type { MemberCardActions } from "./MemberActionsMenu";
import { MemberContacts } from "./MemberContacts";

const CHIP_CLASS = "rounded-full border px-2.5 py-0.5 text-xs font-bold";

/** The colour of the status chip; an active member has none. */
const STATUS_CHIP_CLASSES: Record<Exclude<ManagerMemberRow["status"], "active">, string> = {
  invited: "border-sun/60 bg-sun/15",
  requested: "border-sand/60 bg-sand/15",
  suspended: "border-coral/60 bg-coral/20",
};

/**
 * The square at the card's start side, cropped to cover it, or a person icon. It grows taller than square
 * only when the details beside it need more room.
 */
function MemberPicture({ avatar }: { avatar: string | null }): ReactElement {
  return (
    <span className="relative flex aspect-square w-[45%] shrink-0 items-center justify-center self-stretch border-e border-white/10 bg-black/40">
      {avatar ? (
        // The name is written beside the picture, so the picture needs no text of its own.
        <img src={avatar} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : (
        <PageCardIcon id="users" className="size-16 text-white/60" />
      )}
    </span>
  );
}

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
}

/**
 * The picture; beside it the name, role, a status label when not active, phone and email; and the actions
 * menu in the top end corner.
 *
 * The list item is raised while its menu is open: each card's blur makes its own layer, so the menu
 * would otherwise slide under the next card.
 *
 * @param props - The member and the card's actions.
 * @returns The list item.
 */
export function MemberCard({ member, actions }: MemberCardProps): ReactElement {
  return (
    <li className="relative flex min-w-0 has-[[aria-expanded=true]]:z-20">
      <article
        className={`flex w-full min-w-0 overflow-hidden rounded-[22px] text-white transition-colors hover:border-white/30 focus-within:border-white/40 ${DARK_GLASS_CLASS}`}
      >
        <MemberPicture avatar={member.avatar} />
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 py-2.5 pe-1 ps-2">
          <MemberHeading member={member} />
          <MemberContacts phone={member.phone} email={member.email} />
        </div>
      </article>
      <div className="absolute end-1 top-1">
        <MemberActionsMenu member={member} actions={actions} />
      </div>
    </li>
  );
}
