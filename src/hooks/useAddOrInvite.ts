/** Adding or inviting a person from the Add member page, with each card's own busy state, error and result. */

import { useState } from "react";

import { addMember, inviteMember } from "../api/addMemberApi";
import type { UserSearchCard } from "../api/addMemberApi";
import { ApiError } from "../api/apiClient";
import type { MemberRole } from "../api/managerMembersApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

const TOO_MANY_REQUESTS = 429;
const LIMIT_MESSAGE = "You've added or invited 20 people in the last hour. Try again later.";

/** What became of a person: invited, or added as a member. */
export type AddResult = "invited" | "member";

export interface AddOrInvite {
  /** The people (user ids) whose request is under way. */
  busyIds: ReadonlySet<number>;
  /** Why the last attempt failed, by user id. */
  errors: Readonly<Record<number, string>>;
  /** What this page has done, by user id; the search results are not asked for again. */
  results: Readonly<Record<number, AddResult>>;
  add: (person: UserSearchCard) => void;
  invite: (person: UserSearchCard) => void;
}

/**
 * The actions of a search result's card.
 *
 * @param subdomain - The academy's subdomain.
 * @param role - The role chosen under "Add as".
 * @returns The actions and each person's busy state, error and result.
 */
export function useAddOrInvite(subdomain: string, role: MemberRole): AddOrInvite {
  const [busyIds, setBusyIds] = useState<ReadonlySet<number>>(new Set());
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, AddResult>>({});

  async function run(userId: number, result: AddResult): Promise<void> {
    const send = result === "member" ? addMember : inviteMember;
    setBusyIds((current) => new Set(current).add(userId));
    setErrors((current) => ({ ...current, [userId]: "" }));
    try {
      await send(subdomain, userId, role);
      logger.info("Person added or invited", { userId, result });
      setResults((current) => ({ ...current, [userId]: result }));
    } catch (error) {
      const isLimited = error instanceof ApiError && error.status === TOO_MANY_REQUESTS;
      const message = isLimited ? LIMIT_MESSAGE : toErrorMessage(error, "Something went wrong.");
      logger.error("Adding or inviting failed", { userId, result, error: message });
      setErrors((current) => ({ ...current, [userId]: message }));
    } finally {
      setBusyIds((current) => new Set([...current].filter((id) => id !== userId)));
    }
  }

  return {
    busyIds,
    errors,
    results,
    add: (person) => void run(person.id, "member"),
    invite: (person) => void run(person.id, "invited"),
  };
}
