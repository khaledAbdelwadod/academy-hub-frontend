/** Turning a subscription's raw fields into the text people read (money, dates, billing, status). */

import type { Payment } from "../api/paymentApi";
import type { PlatformCycle, Subscription, SubscriptionStatus } from "../api/subscriptionApi";
import { addInterval, parseDateKey, toDateKey } from "./calendarDates";

const CYCLE_LABELS: Record<PlatformCycle, string> = { monthly: "Monthly", yearly: "Yearly" };
const SINGLE_UNIT_LABELS: Record<string, string> = { day: "Daily", week: "Weekly", month: "Monthly", year: "Yearly" };
const NOT_SET = "—";

export const STATUS_LABELS: Record<SubscriptionStatus, string> = {
  upcoming: "Upcoming",
  trial: "Free trial",
  paid: "Paid",
  expiring: "Ending soon",
  expired: "Expired",
  unpaid: "Unpaid",
  ended: "Ended",
};

/**
 * Money as text, e.g. "1,000.00 EGP".
 *
 * @param amount - A 2-decimal string from the API, or null.
 * @param currency - A 3-letter currency code.
 * @returns The formatted amount, or a dash when there is none.
 */
export function formatMoney(amount: string | null, currency: string): string {
  if (amount === null) return NOT_SET;
  const formatted = Number(amount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${formatted} ${currency}`.trim();
}

/** A date-only value ("YYYY-MM-DD") as "5 Oct 2026", without a timezone shifting it a day. */
export function formatDay(value: string | null): string {
  if (!value) return NOT_SET;
  return parseDateKey(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** How often something is billed: "One-time", "Monthly", "Every 3 months" (a dash if unknown). */
export function describeInterval(billingType: string, count: number | null, unit: string): string {
  if (billingType === "one_time") return "One-time";
  if (!unit) return NOT_SET;
  if ((count ?? 1) === 1) return SINGLE_UNIT_LABELS[unit] ?? NOT_SET;
  return `Every ${count} ${unit}s`;
}

/** "Monthly", "Yearly", "Every 3 months", "One-time" - or "Not chosen yet" for a platform fee with no cycle. */
export function describeBilling(subscription: Subscription): string {
  if (subscription.kind === "platform") {
    return subscription.cycle ? CYCLE_LABELS[subscription.cycle] : "Not chosen yet";
  }
  return describeInterval(subscription.billing_type, subscription.interval_count, subscription.interval_unit);
}

/**
 * The last day a payment covers when its period starts on `start` ("YYYY-MM-DD" in, "YYYY-MM-DD" out).
 *
 * @param start - The first covered day.
 * @param count - Billing units in the period (e.g. 3).
 * @param unit - "day", "week", "month", or "year".
 */
export function coveredUntil(start: string, count: number, unit: string): string {
  const next = addInterval(parseDateKey(start), count, unit);
  return toDateKey(new Date(next.getFullYear(), next.getMonth(), next.getDate() - 1));
}

/** "today", "tomorrow", or "in 4 days (30 Sep 2026)" for a coverage/trial that ends on `endsOn`. */
export function describeWhen(daysLeft: number, endsOn: string | null): string {
  if (daysLeft <= 0) return "today";
  if (daysLeft === 1) return "tomorrow";
  return `in ${daysLeft} days${endsOn ? ` (${formatDay(endsOn)})` : ""}`;
}

/** One short line saying where a subscription stands, e.g. "Paid until 30 Sep 2026". */
export function describeStatus(subscription: Subscription): string {
  const { status, days_left: daysLeft, ends_on: endsOn, paid_through: paidThrough } = subscription;
  switch (status) {
    case "trial":
      return daysLeft === null ? "Free trial" : `Free trial ends ${describeWhen(daysLeft, endsOn)}`;
    case "paid":
      return paidThrough ? `Paid until ${formatDay(paidThrough)}` : "Paid";
    case "expiring":
      return daysLeft === null ? "Ending soon" : `Ends ${describeWhen(daysLeft, endsOn)}`;
    case "expired":
      return `Expired on ${formatDay(paidThrough)}`;
    case "unpaid":
      return "Not paid yet";
    case "upcoming":
      return `Starts ${formatDay(subscription.started_on)}`;
    case "ended":
      return `Ended ${formatDay(subscription.ended_on)}`;
  }
}

/** The name people know a subscription by: "Platform fee" or the plan's name. */
export function subscriptionTitle(subscription: Subscription): string {
  return subscription.kind === "platform" ? "Platform fee" : (subscription.plan?.name ?? "Plan");
}

/** "2 periods due" for a lapsed subscription that owes some, otherwise null. */
export function periodsDueLabel(subscription: Subscription): string | null {
  const { periods_due: due, status } = subscription;
  if (!due || (status !== "unpaid" && status !== "expired")) return null;
  return `${due} period${due === 1 ? "" : "s"} due`;
}

/** The days a payment covers, e.g. "1 Nov 2026 – 30 Nov 2026". */
export function paymentPeriod(payment: Payment): string {
  return payment.period_end
    ? `${formatDay(payment.period_start)} – ${formatDay(payment.period_end)}`
    : "One-time payment";
}

/** A recorded payment's amount, day, who recorded it and note, on one line. */
export function paymentDetails(payment: Payment, currency: string): string {
  return [
    formatMoney(payment.amount, currency),
    `paid ${formatDay(payment.paid_on)}`,
    payment.recorded_by_name && `by ${payment.recorded_by_name}`,
    payment.note,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** The sentence a banner shows for a subscription that needs attention. */
export function alertMessage(subscription: Subscription): string {
  const { status, days_left: daysLeft, ends_on: endsOn } = subscription;
  const when = daysLeft === null ? "soon" : describeWhen(daysLeft, endsOn);

  if (subscription.kind === "platform") {
    return status === "trial"
      ? `Your free trial ends ${when}. Choose a plan and pay to keep your access.`
      : `Your subscription ends ${when}. Renew to keep your access.`;
  }
  const title = subscriptionTitle(subscription);
  if (status === "expired") return `Your ${title} subscription has expired.`;
  if (status === "unpaid") return `Your ${title} subscription hasn't been paid yet.`;
  return `Your ${title} subscription ends ${when}.`;
}
