/** A small coloured pill for a subscription's status: paid, free trial, ending soon, expired, ... */

import type { ReactElement } from "react";

import type { SubscriptionStatus } from "../../api/subscriptionApi";
import { STATUS_LABELS } from "../../utils/subscriptionFormat";

/** The colours for each status on a light surface (the pages), and on the Home card's dark glass. */
const TONE_CLASSES = {
  light: {
    paid: "bg-teal/15 text-teal",
    trial: "bg-mint/15 text-pine",
    expiring: "bg-sun/40 text-black",
    expired: "bg-red-100 text-red-600",
    unpaid: "bg-red-100 text-red-600",
    upcoming: "bg-gray-100 text-gray-500",
    ended: "bg-gray-100 text-gray-500",
  },
  dark: {
    paid: "bg-mint/30 text-white",
    trial: "bg-mint/20 text-white",
    expiring: "bg-sun/30 text-white",
    expired: "bg-coral/30 text-white",
    unpaid: "bg-coral/30 text-white",
    upcoming: "bg-white/10 text-white/70",
    ended: "bg-white/10 text-white/70",
  },
} satisfies Record<string, Record<SubscriptionStatus, string>>;

interface SubscriptionStatusBadgeProps {
  status: SubscriptionStatus;
  /** "dark" on the Home card; "light" (the default) on a page. */
  tone?: keyof typeof TONE_CLASSES;
}

/**
 * The status pill.
 *
 * @param props - The status and the surface it sits on.
 * @returns The pill.
 */
export function SubscriptionStatusBadge({ status, tone = "light" }: SubscriptionStatusBadgeProps): ReactElement {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${TONE_CLASSES[tone][status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
