/** Adding or inviting a person from the Add member page, with each card's own busy state, error and result. */

import { useState } from "react";

import { addMember, inviteMember } from "../api/addMemberApi";
import type { UserSearchCard } from "../api/addMemberApi";
import { ApiError } from "../api/apiClient";
import type { MemberRole } from "../api/managerMembersApi";
import { logger } from "../utils/logger";

const TOO_MANY_REQUESTS = 429;
const LIMIT_MESSAGE = "You've added or invited 20 people in the last hour. Try again later.";

/** What became of a person: invited, or added as a member. */
export type AddResult = "invited" | "member";

/** Shown when the server gave no answer to word it, such as when the network is down. */
const FAILED_MESSAGES: Record<AddResult, string> = {
  invited: "Could not invite that person.",
  member: "Could not add that member.",
};

/** The sentence for a failed attempt. Only the API's own errors carry text fit to show. */
function failureMessage(error: unknown, attempt: AddResult): string {
  if (!(error instanceof ApiError)) return FAILED_MESSAGES[attempt];
  return error.status === TOO_MANY_REQUESTS ? LIMIT_MESSAGE : error.message;
}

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
 * @param searchVersion - Which search the shown results answer, or null while there are none. A new one
 * drops the old errors and results: the new results come from the server with the true standing.
 * @returns The actions and each person's busy state, error and result.
 */
export function useAddOrInvite(
  subdomain: string,
  role: MemberRole,
  searchVersion: number | null,
): AddOrInvite {
  const [busyIds, setBusyIds] = useState<ReadonlySet<number>>(new Set());
  const [errors, setErrors] = useState<Record<number, string>>({});
  const [results, setResults] = useState<Record<number, AddResult>>({});
  const [seenVersion, setSeenVersion] = useState(searchVersion);

  // React's "adjust state during render" pattern, so the new results are never drawn with old messages.
  if (searchVersion !== null && searchVersion !== seenVersion) {
    setSeenVersion(searchVersion);
    setErrors({});
    setResults({});
  }

  async function run(userId: number, result: AddResult): Promise<void> {
    const send = result === "member" ? addMember : inviteMember;
    setBusyIds((current) => new Set(current).add(userId));
    setErrors((current) => ({ ...current, [userId]: "" }));
    try {
      await send(subdomain, userId, role);
      logger.info("Person added or invited", { userId, result });
      setResults((current) => ({ ...current, [userId]: result }));
    } catch (error) {
      const message = failureMessage(error, result);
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
