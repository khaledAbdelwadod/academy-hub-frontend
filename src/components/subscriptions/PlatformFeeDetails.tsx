/**
 * What a player does about the platform fee: pick monthly/yearly (before paying), and how to pay. It only appears
 * on the Home card (the subscriptions block and the payment notice), so it is written for dark glass: white text,
 * grey secondary text.
 */

import { useState } from "react";
import type { ReactElement } from "react";

import type { PlatformCycle, PlatformFeeSummary, Subscription } from "../../api/subscriptionApi";
import { choosePlatformCycle } from "../../api/subscriptionApi";
import { logger } from "../../utils/logger";
import { formatMoney } from "../../utils/subscriptionFormat";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { PlatformCyclePicker } from "./PlatformCyclePicker";

interface PlatformFeeDetailsProps {
  subdomain: string;
  fee: PlatformFeeSummary;
  subscription: Subscription;
  /** The academy's phone number, shown as a fallback for questions. */
  contactPhone: string;
  /** Called after the player picks a cycle, so the parent can reload their subscriptions. */
  onChanged: () => void;
}

function PayInstructions({ text }: { text: string }): ReactElement {
  return (
    <div className="rounded-xl border border-white/10 bg-black/20 px-4 py-3">
      <p className={`text-xs font-semibold uppercase tracking-wider ${DARK_MUTED_TEXT_CLASS}`}>How to pay</p>
      <p className="mt-1 whitespace-pre-line text-sm">{text}</p>
    </div>
  );
}

export function PlatformFeeDetails({
  subdomain,
  fee,
  subscription,
  contactPhone,
  onChanged,
}: PlatformFeeDetailsProps): ReactElement {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Once a payment is on record only the super admin can change the cycle.
  const canChoose = subscription.paid_through === null && fee.available_cycles.length > 0;

  function handleChoose(cycle: PlatformCycle): void {
    setBusy(true);
    setError(null);
    choosePlatformCycle(subdomain, cycle)
      .then(onChanged)
      .catch((caught: unknown) => {
        const message = caught instanceof Error ? caught.message : "Could not save your choice.";
        logger.error("Failed to choose platform cycle", { error: message });
        setError(message);
      })
      .finally(() => setBusy(false));
  }

  return (
    <div className="flex flex-col gap-3">
      {canChoose ? (
        <div className="flex flex-col gap-2">
          <p className={`text-xs font-semibold uppercase tracking-wider ${DARK_MUTED_TEXT_CLASS}`}>
            {subscription.cycle ? "Your plan" : "Choose how you'd like to pay"}
          </p>
          <PlatformCyclePicker fee={fee} current={subscription.cycle} disabled={busy} onChoose={handleChoose} />
        </div>
      ) : (
        subscription.cycle && (
          <p className="text-sm">
            Amount due: <span className="font-bold">{formatMoney(subscription.price, subscription.currency)}</span>{" "}
            {subscription.cycle === "monthly" ? "per month" : "per year"}
          </p>
        )
      )}

      {error && <p className="text-sm text-red-300">{error}</p>}
      {fee.instructions && <PayInstructions text={fee.instructions} />}
      {contactPhone && (
        <p className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>
          Questions? Call{" "}
          <a
            href={`tel:${contactPhone}`}
            className="font-bold text-white underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {contactPhone}
          </a>
        </p>
      )}
    </div>
  );
}
