/** The Home card's body for a blocked player: the payment notice instead of the news. */

import type { ReactElement } from "react";

import { SubscriptionBlockedGate } from "../subscriptions/SubscriptionBlockedGate";
import { CardScrollRegion } from "./CardScrollRegion";

interface BlockedHomeBodyProps {
  subdomain: string;
  academyName: string;
  /** "unpaid" (free trial over) or "expired" (a paid period ran out). */
  reason: "unpaid" | "expired" | null;
}

/**
 * The payment notice that replaces the news for a blocked player.
 *
 * @param props - The academy's subdomain and name, and why the player is blocked.
 * @returns The scrolling notice region.
 */
export function BlockedHomeBody({
  subdomain,
  academyName,
  reason,
}: BlockedHomeBodyProps): ReactElement {
  return (
    <CardScrollRegion label="Subscription payment">
      <div className="my-auto">
        <SubscriptionBlockedGate subdomain={subdomain} academyName={academyName} reason={reason} />
      </div>
    </CardScrollRegion>
  );
}
