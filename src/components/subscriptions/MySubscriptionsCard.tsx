/** The member's "Your subscriptions" block, first in the news list of their Home card: status of each, and how to act on the platform fee. */

import { useId } from "react";
import type { ReactElement, Ref } from "react";

import type { MySubscriptions, Subscription } from "../../api/subscriptionApi";
import { useMySubscriptions } from "../../hooks/useMySubscriptions";
import { describeBilling, describeStatus, formatMoney, subscriptionTitle } from "../../utils/subscriptionFormat";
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
    <li className="flex flex-col gap-3 border-t border-mint/40 py-4 first:border-t-0 first:pt-0 last:pb-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-base font-extrabold text-black">{subscriptionTitle(subscription)}</p>
          <p className="text-sm text-black/70">
            {describeBilling(subscription)}
            {subscription.price !== null && ` · ${formatMoney(subscription.price, subscription.currency)}`}
          </p>
          <p className="mt-0.5 text-sm text-black">{describeStatus(subscription)}</p>
        </div>
        <SubscriptionStatusBadge status={subscription.status} />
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
      className="shrink-0 rounded-2xl border border-mint bg-white/90 px-4 py-4 text-black focus-visible:outline-3 focus-visible:outline-pine"
    >
      <h3 id={titleId} className="mb-3 text-lg font-extrabold text-black">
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
