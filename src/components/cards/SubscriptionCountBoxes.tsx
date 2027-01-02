/** The three numbers on the Subscriptions window: unpaid, expired and ending soon. */

import type { ReactElement } from "react";

import { useSubscriptionCounts } from "../../hooks/useSubscriptionCounts";
import type { CountedStatus } from "../../hooks/useSubscriptionCounts";
import { CountBox } from "./CountBox";

const BOXES: ReadonlyArray<{ status: CountedStatus; label: string }> = [
  { status: "unpaid", label: "Unpaid" },
  { status: "expired", label: "Expired" },
  { status: "expiring", label: "Ending soon" },
];

/**
 * The window's main content: three large boxes, side by side when the card is wide enough for them and
 * stacked otherwise.
 *
 * @param props - The academy's subdomain.
 * @returns The boxes.
 */
export function SubscriptionCountBoxes({ subdomain }: { subdomain: string }): ReactElement {
  const counts = useSubscriptionCounts(subdomain);

  return (
    <span className="@container my-auto block w-full max-w-4xl shrink-0 py-3">
      <span className="grid grid-cols-1 gap-3 @min-[28rem]:grid-cols-3 @min-[44rem]:gap-5">
        {BOXES.map(({ status, label }) => (
          <CountBox key={status} count={counts[status]} label={label} />
        ))}
      </span>
    </span>
  );
}
