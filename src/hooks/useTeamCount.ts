/** The number of teams, for the Teams window of the card row. */

import { useEffect, useState } from "react";

import { countTeams } from "../api/teamApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";
import type { MemberCount } from "./useMemberCounts";

/**
 * Count the academy's teams.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The number, or whether it is still loading or could not be loaded.
 */
export function useTeamCount(subdomain: string): MemberCount {
  const [count, setCount] = useState<MemberCount>("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function load(): Promise<void> {
      try {
        setCount(await countTeams(subdomain, controller.signal));
      } catch (error) {
        if (controller.signal.aborted) return;
        logger.error("Failed to count teams", { error: toErrorMessage(error, "Unknown error") });
        setCount("error");
      }
    }

    void load();
    return () => controller.abort();
  }, [subdomain]);

  return count;
}
