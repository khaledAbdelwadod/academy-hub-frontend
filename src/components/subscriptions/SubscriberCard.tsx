/** One member's subscription as a dark glass card: who, which plan, where it stands, and its actions. */

import type { ReactElement } from "react";

import type { Subscription } from "../../api/subscriptionApi";
import { describeInterval, describeStatus, formatMoney, periodsDueLabel } from "../../utils/subscriptionFormat";
import { CardMenu } from "../ui/CardMenu";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS, MINT_BUTTON_CLASS } from "../ui/darkStyles";
import { SubscriptionStatusBadge } from "./SubscriptionStatusBadge";

interface SubscriberCardProps {
  subscription: Subscription;
  onPayments: (subscription: Subscription) => void;
  onEnd: (subscription: Subscription) => void;
}

/**
 * The card. The list item is raised while its menu is open, so the menu does not slide under the next card.
 *
 * @param props - The subscription, and what "Payments" and "End subscription" do.
 * @returns The list item.
 */
export function SubscriberCard({ subscription, onPayments, onEnd }: SubscriberCardProps): ReactElement {
  const { member } = subscription;
  const dueLabel = periodsDueLabel(subscription);

  return (
    <li className="relative flex min-w-0 has-[[aria-expanded=true]]:z-20">
      <article className={`flex w-full flex-col gap-3 ${GLASS_CARD_CLASS}`}>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-lg font-bold leading-6 [overflow-wrap:anywhere]">
              <bdi>
                {member.first_name} {member.last_name}
              </bdi>
            </h2>
            <p className={`text-sm capitalize ${DARK_MUTED_TEXT_CLASS}`}>{member.role}</p>
          </div>
          <SubscriptionStatusBadge status={subscription.status} tone="dark" />
        </div>
        <div className="flex flex-1 flex-col gap-0.5 text-sm [overflow-wrap:anywhere]">
          <p>
            <bdi>{subscription.plan?.name}</bdi> ·{" "}
            {describeInterval(subscription.billing_type, subscription.interval_count, subscription.interval_unit)}
          </p>
          <p className="text-base font-bold">
            <bdi>{formatMoney(subscription.price, subscription.currency)}</bdi>
          </p>
          <p className={DARK_MUTED_TEXT_CLASS}>{describeStatus(subscription)}</p>
          {dueLabel && <p className="font-bold text-red-300">{dueLabel}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => onPayments(subscription)} className={`flex-1 ${MINT_BUTTON_CLASS}`}>
            Payments
          </button>
          {subscription.status !== "ended" && (
            <CardMenu
              label={`Actions for ${member.first_name}`}
              items={[{ label: "End subscription", onSelect: () => onEnd(subscription), isDanger: true }]}
            />
          )}
        </div>
      </article>
    </li>
  );
}
