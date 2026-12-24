/** A strip under the top bar warning that a subscription is about to end (or has lapsed). */

import type { ReactElement } from "react";

import type { Subscription } from "../../api/subscriptionApi";
import { alertMessage } from "../../utils/subscriptionFormat";
import { DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";

interface SubscriptionAlertBannerProps {
  alerts: Subscription[];
  /** Takes the member to where they can act on it (the Home card, with the subscriptions block first). */
  onView: () => void;
  /** True on the card row, where the strip lies over the grass: it is then dark glass, like the cards. */
  isOnCardRow?: boolean;
}

/** What the strip looks like over the page's video (frosted white) and over the card row's grass (dark glass). */
const SURFACE_CLASS = {
  video: { box: "border-sun bg-white/70 backdrop-blur-2xl", message: "text-black", view: "text-mint hover:text-pine" },
  cardRow: { box: `border-sun ${DARK_GLASS_FILL_CLASS}`, message: "text-white", view: "text-white hover:text-white/80" },
} as const;

/**
 * The warning strip.
 *
 * @param props - The subscriptions to warn about, what "View" does, and whether the strip sits on the card row.
 * @returns The strip.
 */
export function SubscriptionAlertBanner({
  alerts,
  onView,
  isOnCardRow = false,
}: SubscriptionAlertBannerProps): ReactElement {
  const surface = SURFACE_CLASS[isOnCardRow ? "cardRow" : "video"];

  return (
    <div className="relative z-10 mx-auto mb-1 w-full max-w-[900px] shrink-0 px-4 sm:px-8" role="status">
      <div
        className={`flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.3)] ${surface.box}`}
      >
        <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0 text-coral" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v4m0 4h.01M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20h15.4a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {alerts.map((subscription) => (
            <p key={subscription.id} className={`text-sm ${surface.message}`}>
              {alertMessage(subscription)}
            </p>
          ))}
        </div>
        <button
          type="button"
          onClick={onView}
          className={`shrink-0 text-xs font-bold uppercase tracking-wide underline ${surface.view}`}
        >
          View
        </button>
      </div>
    </div>
  );
}
