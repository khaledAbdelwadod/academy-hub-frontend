/** The number on the Membership Requests window: pending join requests. */

import type { ReactElement } from "react";

import { usePendingRequestCount } from "../../hooks/usePendingRequestCount";
import { CountBox } from "./CountBox";

/**
 * The window's main content: one large box, centred.
 *
 * @param props - The academy's subdomain.
 * @returns The box.
 */
export function PendingRequestsBox({ subdomain }: { subdomain: string }): ReactElement {
  const count = usePendingRequestCount(subdomain);

  return (
    <span className="@container my-auto block w-full max-w-4xl shrink-0 py-3">
      <span className="mx-auto grid max-w-md grid-cols-1">
        <CountBox count={count} label={count === 1 ? "Pending request" : "Pending requests"} />
      </span>
    </span>
  );
}
