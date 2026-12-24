/** The payment notice shown in the Home card when an unpaid platform fee blocks a player. */

import type { ReactElement } from "react";

import type { MySubscriptions } from "../../api/subscriptionApi";
import { useMySubscriptions } from "../../hooks/useMySubscriptions";
import { PlatformFeeDetails } from "./PlatformFeeDetails";

interface SubscriptionBlockedGateProps {
  subdomain: string;
  academyName: string;
  /** "unpaid" (free trial over, nothing paid yet) or "expired" (a paid period ran out). */
  reason: "unpaid" | "expired" | null;
}

function GateContent({
  subdomain,
  data,
  reload,
}: {
  subdomain: string;
  data: MySubscriptions;
  reload: () => void;
}): ReactElement | null {
  const platform = data.subscriptions.find((subscription) => subscription.kind === "platform");
  if (!platform || !data.platform_fee) return null;

  return (
    <div className="mt-5 flex flex-col gap-4 text-start">
      <PlatformFeeDetails
        subdomain={subdomain}
        fee={data.platform_fee}
        subscription={platform}
        contactPhone={data.academy.contact_phone}
        onChanged={reload}
      />
    </div>
  );
}

/**
 * The notice itself: why the player is blocked, the fee details and a "check again" button.
 *
 * It sits inside the Home card, whose grass picture is too dark for its dark text, so it has a white panel
 * of its own, like the news posts and the "Your subscriptions" block; the academy's logo shows at the top
 * of the card row.
 *
 * @param props - The academy's subdomain and name, and why the player is blocked.
 * @returns The notice content.
 */
export function SubscriptionBlockedGate({
  subdomain,
  academyName,
  reason,
}: SubscriptionBlockedGateProps): ReactElement {
  const { state, reload } = useMySubscriptions(subdomain);
  const title = reason === "expired" ? "Your subscription has expired" : "Your free trial has ended";

  return (
    <div className="rounded-2xl border border-mint bg-white/90 px-4 py-5 text-black">
      <h3 className="text-center text-xl font-extrabold leading-tight text-black">{title}</h3>
      <p className="mx-auto mt-3 max-w-[400px] text-center text-[15px] leading-relaxed text-black/75">
        To keep training with {academyName}, complete your subscription payment. Your access comes back as soon as
        it&apos;s recorded.
      </p>

      {state.status === "loading" && <p className="mt-5 text-center text-sm text-black/60">Loading…</p>}
      {state.status === "error" && <p className="mt-5 text-center text-sm text-red-700">{state.message}</p>}
      {state.status === "ready" && <GateContent subdomain={subdomain} data={state.data} reload={reload} />}

      <button
        type="button"
        onClick={() => window.location.reload()}
        className="mx-auto mt-6 block min-h-11 rounded-xl bg-mint px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-mint/85"
      >
        I&apos;ve paid - check again
      </button>
    </div>
  );
}
