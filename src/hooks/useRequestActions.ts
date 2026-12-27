/** Approving and rejecting join requests, with each request's own busy state and error. */

import { useState } from "react";

import { removeMember, updateMember } from "../api/managerMembersApi";
import type { ManagerMembershipRequestRow } from "../api/managerMembershipRequestsApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export interface RequestActions {
  /** The requests being approved or rejected, or just done and about to leave the list. */
  busyIds: ReadonlySet<number>;
  /** Why the last action on a request failed, by request id. */
  errors: Readonly<Record<number, string>>;
  approve: (request: ManagerMembershipRequestRow) => void;
  /** Reject the request after the manager confirms. */
  reject: (request: ManagerMembershipRequestRow) => void;
}

/**
 * The actions of a request's card.
 *
 * @param subdomain - The academy's subdomain.
 * @param onDone - Called after an action succeeds, so the list can be fetched again.
 * @returns The actions, the busy requests and the errors.
 */
export function useRequestActions(subdomain: string, onDone: () => void): RequestActions {
  const [busyIds, setBusyIds] = useState<ReadonlySet<number>>(new Set());
  const [errors, setErrors] = useState<Record<number, string>>({});

  async function run(action: () => Promise<unknown>, membershipId: number, fallback: string): Promise<void> {
    setBusyIds((current) => new Set(current).add(membershipId));
    setErrors((current) => ({ ...current, [membershipId]: "" }));
    try {
      await action();
      logger.info("Membership request answered", { membershipId });
      // The id stays busy: the card must not take a second press before the new list arrives without it.
      onDone();
    } catch (error) {
      const message = toErrorMessage(error, fallback);
      logger.error("Membership request action failed", { membershipId, error: message });
      setErrors((current) => ({ ...current, [membershipId]: message }));
      setBusyIds((current) => new Set([...current].filter((id) => id !== membershipId)));
    }
  }

  return {
    busyIds,
    errors,
    approve: ({ id }) =>
      void run(() => updateMember(subdomain, id, { status: "active" }), id, "Could not approve that request."),
    reject: ({ id, first_name, last_name }) => {
      if (!window.confirm(`Reject ${first_name} ${last_name}'s request to join?`)) return;
      void run(() => removeMember(subdomain, id), id, "Could not reject that request.");
    },
  };
}
