/** The "⋮" menu on a member's card: change the role, suspend or activate, remove. */

import type { ReactElement } from "react";

import type { ManagerMemberRow } from "../../api/managerMembersApi";
import type { MemberActions } from "../../hooks/useMemberActions";
import { MEMBER_ROLE_OPTIONS } from "../../utils/memberLabels";
import { CardMenu } from "../ui/CardMenu";
import type { CardMenuItem } from "../ui/CardMenu";

/** What a member's card can do: this menu's items, and cancelling an invitation (the card's own button). */
export type MemberCardActions = Pick<
  MemberActions,
  "changeRole" | "toggleStatus" | "remove" | "cancelInvitation" | "cancellingIds"
>;

/** A parent's role is tied to a child, so it is not offered for change. */
function menuItems(member: ManagerMemberRow, actions: MemberCardActions): CardMenuItem[] {
  const roleItems =
    member.role === "parent"
      ? []
      : MEMBER_ROLE_OPTIONS.filter((option) => option.value !== member.role).map((option) => ({
          label: `Make ${option.label.toLowerCase()}`,
          onSelect: () => actions.changeRole(member, option.value),
        }));
  return [
    ...roleItems,
    { label: member.status === "active" ? "Suspend" : "Activate", onSelect: () => actions.toggleStatus(member) },
    { label: "Remove", onSelect: () => actions.remove(member), isDanger: true },
  ];
}

interface MemberActionsMenuProps {
  member: ManagerMemberRow;
  actions: MemberCardActions;
}

/**
 * The button and, when open, its menu.
 *
 * @param props - The member and what each item does.
 * @returns The menu.
 */
export function MemberActionsMenu({ member, actions }: MemberActionsMenuProps): ReactElement {
  return <CardMenu label={`Actions for ${member.first_name} ${member.last_name}`} items={menuItems(member, actions)} />;
}
