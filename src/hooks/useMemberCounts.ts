/** The numbers of active players, coaches and admins, for the Members window of the card row. */

import { useEffect, useState } from "react";

import { countActiveMembers } from "../api/managerMembersApi";
import type { MemberRole } from "../api/managerMembersApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

/** One role's number: still loading, not available, or the number. */
export type MemberCount = "loading" | "error" | number;

export type MemberCounts = Record<MemberRole, MemberCount>;

const LOADING_COUNTS: MemberCounts = { player: "loading", coach: "loading", admin: "loading" };
const COUNTED_ROLES: MemberRole[] = ["player", "coach", "admin"];

/**
 * Count the academy's active members by role, one small request per role. Each number arrives (or
 * fails) on its own.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The number for each role.
 */
export function useMemberCounts(subdomain: string): MemberCounts {
  const [counts, setCounts] = useState<MemberCounts>(LOADING_COUNTS);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCount(role: MemberRole): Promise<void> {
      try {
        const count = await countActiveMembers(subdomain, role, controller.signal);
        setCounts((current) => ({ ...current, [role]: count }));
      } catch (error) {
        if (controller.signal.aborted) return;
        logger.error("Failed to count members", { role, error: toErrorMessage(error, "Unknown error") });
        setCounts((current) => ({ ...current, [role]: "error" }));
      }
    }

    COUNTED_ROLES.forEach((role) => void loadCount(role));
    return () => controller.abort();
  }, [subdomain]);

  return counts;
}
