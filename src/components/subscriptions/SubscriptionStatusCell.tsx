/** A table cell's worth of subscription status: the badge, where it stands, and how many periods are owed. */

import type { ReactElement } from "react";

import type { Subscription } from "../../api/subscriptionApi";
import { describeStatus, periodsDueLabel } from "../../utils/subscriptionFormat";
import { SubscriptionStatusBadge } from "./SubscriptionStatusBadge";

export function SubscriptionStatusCell({ subscription }: { subscription: Subscription }): ReactElement {
  const dueLabel = periodsDueLabel(subscription);

  return (
    <div className="flex flex-col items-start gap-1">
      <SubscriptionStatusBadge status={subscription.status} />
      <span className="text-xs text-black/70">{describeStatus(subscription)}</span>
      {dueLabel && <span className="text-xs font-bold text-red-500">{dueLabel}</span>}
    </div>
  );
}
