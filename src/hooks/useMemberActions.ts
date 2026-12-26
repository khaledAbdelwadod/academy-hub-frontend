/** Changing a member's role or status, and removing a member, from the Members page. */

import { useState } from "react";

import { removeMember, updateMember } from "../api/managerMembersApi";
import type { ManagerMemberRow, MemberRole } from "../api/managerMembersApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export interface MemberActions {
  /** Why the last action failed, or null. */
  actionError: string | null;
  changeRole: (member: ManagerMemberRow, role: MemberRole) => void;
  /** Suspend an active member; activate any other. */
  toggleStatus: (member: ManagerMemberRow) => void;
  /** Remove the member after the manager confirms. */
  remove: (member: ManagerMemberRow) => void;
}

/**
 * The actions of a member's card.
 *
 * @param subdomain - The academy's subdomain.
 * @param onChanged - Called after an action succeeds, so the list can be fetched again.
 * @returns The actions and the last error.
 */
export function useMemberActions(subdomain: string, onChanged: () => void): MemberActions {
  const [actionError, setActionError] = useState<string | null>(null);

  async function run(action: () => Promise<unknown>, membershipId: number, fallback: string): Promise<void> {
    setActionError(null);
    try {
      await action();
      logger.info("Member action succeeded", { membershipId });
      onChanged();
    } catch (error) {
      const message = toErrorMessage(error, fallback);
      logger.error("Member action failed", { membershipId, error: message });
      setActionError(message);
    }
  }

  return {
    actionError,
    changeRole: (member, role) =>
      void run(() => updateMember(subdomain, member.id, { role }), member.id, "Could not update that member's role."),
    toggleStatus: (member) => {
      const status = member.status === "active" ? "suspended" : "active";
      void run(
        () => updateMember(subdomain, member.id, { status }),
        member.id,
        "Could not update that member's status.",
      );
    },
    remove: (member) => {
      if (!window.confirm(`Remove ${member.first_name} ${member.last_name} from this academy?`)) return;
      void run(() => removeMember(subdomain, member.id), member.id, "Could not remove that member.");
    },
  };
}
