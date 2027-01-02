/** The member's "Your subscriptions" block, first in the news list of their Home card: status of each, and how to act on the platform fee. */

import { useId } from "react";
import type { ReactElement, Ref } from "react";

import type { MySubscriptions, Subscription } from "../../api/subscriptionApi";
import { useMySubscriptions } from "../../hooks/useMySubscriptions";
import { describeBilling, describeStatus, formatMoney, subscriptionTitle } from "../../utils/subscriptionFormat";
import { DARK_MUTED_TEXT_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";
import { PlatformFeeDetails } from "./PlatformFeeDetails";
import { SubscriptionStatusBadge } from "./SubscriptionStatusBadge";

interface MySubscriptionsCardProps {
  subdomain: string;
  /** Lets the Home card move keyboard focus here when the warning strip's "View" is pressed. */
  ref?: Ref<HTMLElement>;
}

interface SubscriptionRowProps {
  subdomain: string;
  data: MySubscriptions;
  subscription: Subscription;
  onChanged: () => void;
}

function SubscriptionRow({ subdomain, data, subscription, onChanged }: SubscriptionRowProps): ReactElement {
  const needsAction = subscription.status !== "paid" && subscription.status !== "ended";
  const showFeeDetails = subscription.kind === "platform" && data.platform_fee !== null && needsAction;

  return (
    <li className="flex flex-col gap-3 border-t border-white/10 py-4 first:border-t-0 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-semibold">
            <bdi>{subscriptionTitle(subscription)}</bdi>
          </p>
          <p className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>
            {describeBilling(subscription)}
            {subscription.price !== null && ` · ${formatMoney(subscription.price, subscription.currency)}`}
          </p>
          <p className="mt-1 text-sm">{describeStatus(subscription)}</p>
        </div>
        <SubscriptionStatusBadge status={subscription.status} tone="dark" />
      </div>

      {showFeeDetails && data.platform_fee && (
        <PlatformFeeDetails
          subdomain={subdomain}
          fee={data.platform_fee}
          subscription={subscription}
          contactPhone={data.academy.contact_phone}
          onChanged={onChanged}
        />
      )}
    </li>
  );
}

/**
 * The "Your subscriptions" block; renders nothing until there is something to show.
 *
 * @param props - The academy's subdomain and an optional ref to the block.
 * @returns The block, or null.
 */
export function MySubscriptionsCard({ subdomain, ref }: MySubscriptionsCardProps): ReactElement | null {
  const titleId = useId();
  const { state, reload } = useMySubscriptions(subdomain);
  if (state.status !== "ready" || state.data.subscriptions.length === 0) return null;

  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-labelledby={titleId}
      className={`shrink-0 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white ${DARK_PANEL_CLASS}`}
    >
      <h3 id={titleId} className="mb-4 text-lg font-semibold">
        Your subscriptions
      </h3>
      <ul className="flex flex-col">
        {state.data.subscriptions.map((subscription) => (
          <SubscriptionRow
            key={subscription.id}
            subdomain={subdomain}
            data={state.data}
            subscription={subscription}
            onChanged={reload}
          />
        ))}
      </ul>
    </section>
  );
}
