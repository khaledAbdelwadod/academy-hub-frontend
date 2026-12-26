/** One member of the academy as a dark glass card. */

import type { ReactElement } from "react";

import type { ManagerMemberRow } from "../../api/managerMembersApi";
import { MEMBER_ROLE_LABELS, MEMBER_STATUS_LABELS } from "../../utils/memberLabels";
import { PageCardIcon } from "../cards/pageCardIcons";
import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { MemberActionsMenu } from "./MemberActionsMenu";
import type { MemberCardActions } from "./MemberActionsMenu";

/** A phone or email link: a comfortable target that wraps long text instead of widening the card. */
const CONTACT_LINK_CLASS = `max-w-full rounded-md px-2 py-1 underline-offset-4 [overflow-wrap:anywhere] hover:underline ${DARK_FOCUS_RING_CLASS}`;

/** The address of a `tel:` link: the number's digits and leading plus only. */
function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** The address of a `mailto:` link; encoding stops an odd address from adding a subject or other fields. */
function mailHref(email: string): string {
  return `mailto:${encodeURIComponent(email).replace(/%40/g, "@")}`;
}

/** The round picture, cropped to cover it, or a person icon. */
function MemberPicture({ avatar }: { avatar: string | null }): ReactElement {
  return (
    <span className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-black/40">
      {avatar ? (
        // The name is written under the picture, so the picture needs no text of its own.
        <img src={avatar} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : (
        <PageCardIcon id="users" className="size-10 text-white/70" />
      )}
    </span>
  );
}

interface MemberCardProps {
  member: ManagerMemberRow;
  actions: MemberCardActions;
}

/**
 * Picture, name, role, a status label when not active, phone, email and the actions menu.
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
        className={`flex w-full min-w-0 flex-col items-center gap-1 rounded-[22px] px-4 py-5 text-center text-white ${DARK_GLASS_CLASS}`}
      >
        <MemberPicture avatar={member.avatar} />
        <h2 className="mt-2 max-w-full text-lg font-bold [overflow-wrap:anywhere]">
          <bdi>
            {member.first_name} {member.last_name}
          </bdi>
        </h2>
        <p className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>{MEMBER_ROLE_LABELS[member.role]}</p>
        {member.status !== "active" && (
          <p className="rounded-full border border-sun/60 bg-sun/15 px-3 py-0.5 text-xs font-bold text-white">
            {MEMBER_STATUS_LABELS[member.status]}
          </p>
        )}
        {member.phone && (
          <a href={telHref(member.phone)} dir="ltr" className={`mt-1 ${CONTACT_LINK_CLASS}`}>
            {member.phone}
          </a>
        )}
        <a href={mailHref(member.email)} dir="ltr" className={`text-sm ${CONTACT_LINK_CLASS}`}>
          {member.email}
        </a>
      </article>
      <div className="absolute end-2 top-2">
        <MemberActionsMenu member={member} actions={actions} />
      </div>
    </li>
  );
}
