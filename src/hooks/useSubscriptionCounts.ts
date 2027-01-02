/** The numbers of unpaid, expired and ending-soon subscriptions, for the Subscriptions window of the card row. */

import { useEffect, useState } from "react";

import { buildSubscribersPath, listSubscribers } from "../api/academySubscriptionApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";
import type { MemberCount } from "./useMemberCounts";

export type CountedStatus = "unpaid" | "expired" | "expiring";
export type SubscriptionCounts = Record<CountedStatus, MemberCount>;

const LOADING_COUNTS: SubscriptionCounts = { unpaid: "loading", expired: "loading", expiring: "loading" };
const COUNTED_STATUSES: CountedStatus[] = ["unpaid", "expired", "expiring"];

/**
 * Count the academy's plan subscriptions by status: one request per status for a page of one, whose `count`
 * is the total. Each number arrives (or fails) on its own.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The number for each status.
 */
export function useSubscriptionCounts(subdomain: string): SubscriptionCounts {
  const [counts, setCounts] = useState<SubscriptionCounts>(LOADING_COUNTS);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCount(status: CountedStatus): Promise<void> {
      const path = buildSubscribersPath(subdomain, { status, plan: "", q: "", limit: "1" });
      try {
        const { count } = await listSubscribers(path, controller.signal);
        setCounts((current) => ({ ...current, [status]: count }));
      } catch (error) {
        if (controller.signal.aborted) return;
        logger.error("Failed to count subscriptions", { status, error: toErrorMessage(error, "Unknown error") });
        setCounts((current) => ({ ...current, [status]: "error" }));
      }
    }

    COUNTED_STATUSES.forEach((status) => void loadCount(status));
    return () => controller.abort();
  }, [subdomain]);

  return counts;
}
