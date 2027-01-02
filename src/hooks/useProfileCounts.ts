/** The numbers of locations and join questions, for the Academy Profile window of the card row. */

import { useEffect, useState } from "react";

import { countBranches } from "../api/branchApi";
import { countJoinRequestFields } from "../api/joinRequestApi";
import { fetchMyAcademyProfile } from "../api/managerAcademyApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";
import type { MemberCount } from "./useMemberCounts";

export interface ProfileCounts {
  locations: MemberCount;
  questions: MemberCount;
}

const LOADING_COUNTS: ProfileCounts = { locations: "loading", questions: "loading" };

/** The extra locations, plus the main one when the academy has an address. */
async function countLocations(subdomain: string, signal: AbortSignal): Promise<number> {
  const [profile, branchCount] = await Promise.all([
    fetchMyAcademyProfile(subdomain),
    countBranches(subdomain, signal),
  ]);
  return branchCount + (profile.address ? 1 : 0);
}

/**
 * Count the academy's locations and join questions. Each number arrives (or fails) on its own.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The two numbers, or whether each is still loading or could not be loaded.
 */
export function useProfileCounts(subdomain: string): ProfileCounts {
  const [counts, setCounts] = useState<ProfileCounts>(LOADING_COUNTS);

  useEffect(() => {
    const controller = new AbortController();

    async function load(key: keyof ProfileCounts, count: typeof countLocations): Promise<void> {
      try {
        const total = await count(subdomain, controller.signal);
        if (!controller.signal.aborted) setCounts((current) => ({ ...current, [key]: total }));
      } catch (error) {
        if (controller.signal.aborted) return;
        logger.error("Failed to count for the profile window", { key, error: toErrorMessage(error, "Unknown error") });
        setCounts((current) => ({ ...current, [key]: "error" }));
      }
    }

    void load("locations", countLocations);
    void load("questions", countJoinRequestFields);
    return () => controller.abort();
  }, [subdomain]);

  return counts;
}
