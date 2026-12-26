/** The English names of member roles and statuses. */

import type { ManagerMemberRow, MemberRole } from "../api/managerMembersApi";

/** The roles a manager can give a member, in the order they are offered. */
export const MEMBER_ROLE_OPTIONS: ReadonlyArray<{ value: MemberRole; label: string }> = [
  { value: "admin", label: "Admin" },
  { value: "coach", label: "Coach" },
  { value: "player", label: "Player" },
];

/** The name of every role a listed member can have. */
export const MEMBER_ROLE_LABELS: Record<ManagerMemberRow["role"], string> = {
  admin: "Admin",
  coach: "Coach",
  player: "Player",
  parent: "Parent",
};

/** The name of every membership status. */
export const MEMBER_STATUS_LABELS: Record<ManagerMemberRow["status"], string> = {
  active: "Active",
  invited: "Invited",
  requested: "Requested",
  suspended: "Suspended",
};
