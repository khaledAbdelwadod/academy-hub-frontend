/** One plan as a dark glass card. */

import type { ReactElement } from "react";

import type { Plan } from "../../api/academySubscriptionApi";
import { describeInterval, formatMoney } from "../../utils/subscriptionFormat";
import { CardMenu } from "../ui/CardMenu";
import type { CardMenuItem } from "../ui/CardMenu";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";

/**
 * Name, Active or Archived, the actions menu, then price, billing, description and subscriber count.
 *
 * @param props - The plan and its menu's actions.
 * @returns The list item.
 */
export function PlanCard({ plan, actions }: { plan: Plan; actions: CardMenuItem[] }): ReactElement {
  return (
    <li className="relative flex min-w-0 has-[[aria-expanded=true]]:z-20">
      <article className={`flex w-full flex-col gap-3 ${GLASS_CARD_CLASS}`}>
        <div className="flex items-start gap-2">
          <h2 className="min-w-0 flex-1 text-lg font-bold leading-6 [overflow-wrap:anywhere]">
            <bdi>{plan.name}</bdi>
          </h2>
          <span
            className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
              plan.is_active ? "bg-mint/30" : "bg-white/10 text-white/70"
            }`}
          >
            {plan.is_active ? "Active" : "Archived"}
          </span>
          <div className="-me-2 -mt-2 shrink-0">
            <CardMenu label={`Actions for ${plan.name}`} items={actions} />
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-1 [overflow-wrap:anywhere]">
          <p>
            <bdi className="text-lg font-bold">{formatMoney(plan.price, plan.currency)}</bdi> ·{" "}
            {describeInterval(plan.billing_type, plan.interval_count, plan.interval_unit)}
          </p>
          {plan.description && (
            <p dir="auto" className={`user-text whitespace-pre-line text-sm ${DARK_MUTED_TEXT_CLASS}`}>
              {plan.description}
            </p>
          )}
        </div>
        <p className="text-sm font-bold tabular-nums">
          {plan.subscriber_count} {plan.subscriber_count === 1 ? "subscriber" : "subscribers"}
        </p>
      </article>
    </li>
  );
}
