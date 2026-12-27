/** The number of pending join requests, for the Membership Requests window of the card row. */

import { useEffect, useState } from "react";

import { countMembershipRequests } from "../api/managerMembershipRequestsApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";
import type { MemberCount } from "./useMemberCounts";

/**
 * Count the academy's pending join requests.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The number, or whether it is still loading or could not be loaded.
 */
export function usePendingRequestCount(subdomain: string): MemberCount {
  const [count, setCount] = useState<MemberCount>("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function load(): Promise<void> {
      try {
        setCount(await countMembershipRequests(subdomain, controller.signal));
      } catch (error) {
        if (controller.signal.aborted) return;
        logger.error("Failed to count membership requests", { error: toErrorMessage(error, "Unknown error") });
        setCount("error");
      }
    }

    void load();
    return () => controller.abort();
  }, [subdomain]);

  return count;
}
