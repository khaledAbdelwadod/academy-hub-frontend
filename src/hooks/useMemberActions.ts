/** Changing a member's role or status, removing a member and cancelling an invitation, from the Members page. */

import { useState } from "react";

import { ApiError } from "../api/apiClient";
import { cancelInvitation, ManagerMembersError, removeMember, updateMember } from "../api/managerMembersApi";
import type { ManagerMemberRow, MemberRole } from "../api/managerMembersApi";
import { logger } from "../utils/logger";

export interface MemberActions {
  /** Why the last action failed, or null. */
  actionError: string | null;
  changeRole: (member: ManagerMemberRow, role: MemberRole) => void;
  /** Suspend an active member; activate any other. */
  toggleStatus: (member: ManagerMemberRow) => void;
  /** Remove the member after the manager confirms. */
  remove: (member: ManagerMemberRow) => void;
  /** Cancel an invited person's invitation after the manager confirms. */
  cancelInvitation: (member: ManagerMemberRow) => void;
  /** The invitations being cancelled, or just cancelled and about to leave the list. */
  cancellingIds: ReadonlySet<number>;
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

  const [cancellingIds, setCancellingIds] = useState<ReadonlySet<number>>(new Set());

  /** Run an action and report a failure; true when it succeeded. */
  async function run(action: () => Promise<unknown>, membershipId: number, fallback: string): Promise<boolean> {
    setActionError(null);
    try {
      await action();
      logger.info("Member action succeeded", { membershipId });
      onChanged();
      return true;
    } catch (error) {
      // Only the API's own errors carry text fit to show; a network failure would read "Failed to fetch".
      const isWorded = error instanceof ApiError || error instanceof ManagerMembersError;
      const message = isWorded ? error.message : fallback;
      logger.error("Member action failed", { membershipId, error: message });
      setActionError(message);
      return false;
    }
  }

  async function runCancel(membershipId: number): Promise<void> {
    setCancellingIds((current) => new Set(current).add(membershipId));
    const isCancelled = await run(
      () => cancelInvitation(subdomain, membershipId),
      membershipId,
      "Could not cancel that invitation.",
    );
    // A cancelled card stays busy until the new list arrives without it.
    if (!isCancelled) {
      setCancellingIds((current) => new Set([...current].filter((id) => id !== membershipId)));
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
    cancelInvitation: (member) => {
      if (!window.confirm(`Cancel the invitation for ${member.first_name} ${member.last_name}?`)) return;
      void runCancel(member.id);
    },
    cancellingIds,
  };
}
