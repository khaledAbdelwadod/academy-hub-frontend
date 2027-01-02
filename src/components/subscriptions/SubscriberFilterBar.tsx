/** The Subscribers list's two filters: plan and status. */

import type { ReactElement } from "react";

import type { Plan } from "../../api/academySubscriptionApi";
import { DARK_FOCUS_RING_CLASS, DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";

const SELECT_CLASS = `scheme-dark h-12 min-w-0 flex-1 rounded-full border border-white/25 px-4 text-base text-white sm:max-w-64 [&>option]:bg-neutral-900 ${DARK_GLASS_FILL_CLASS} ${DARK_FOCUS_RING_CLASS}`;

/** "" is everyone whose subscription has not ended. */
const STATUS_OPTIONS = [
  { value: "", label: "Current" },
  { value: "unpaid", label: "Unpaid" },
  { value: "expiring", label: "Ending soon" },
  { value: "expired", label: "Expired" },
  { value: "paid", label: "Paid" },
  { value: "upcoming", label: "Upcoming" },
  { value: "ended", label: "Ended" },
];

interface SubscriberFilterBarProps {
  /** Every plan, archived ones too. */
  plans: Plan[];
  plan: string;
  status: string;
  onChange: (plan: string, status: string) => void;
}

/**
 * The two selects, side by side.
 *
 * @param props - The plans, the chosen values and what choosing does.
 * @returns The row.
 */
export function SubscriberFilterBar({ plans, plan, status, onChange }: SubscriberFilterBarProps): ReactElement {
  return (
    <div className="flex gap-2">
      <select
        aria-label="Filter by plan"
        value={plan}
        onChange={(event) => onChange(event.target.value, status)}
        className={SELECT_CLASS}
      >
        <option value="">All plans</option>
        {plans.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
      <select
        aria-label="Filter by status"
        value={status}
        onChange={(event) => onChange(plan, event.target.value)}
        className={SELECT_CLASS}
      >
        {STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
