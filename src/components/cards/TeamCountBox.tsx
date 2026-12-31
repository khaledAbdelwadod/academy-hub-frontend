/** The number on the Teams window: the academy's teams. */

import type { ReactElement } from "react";

import { useTeamCount } from "../../hooks/useTeamCount";
import { CountBox } from "./CountBox";

/**
 * The window's main content: one large box, centred.
 *
 * @param props - The academy's subdomain.
 * @returns The box.
 */
export function TeamCountBox({ subdomain }: { subdomain: string }): ReactElement {
  const count = useTeamCount(subdomain);

  return (
    <span className="@container my-auto block w-full max-w-4xl shrink-0 py-3">
      <span className="mx-auto grid max-w-md grid-cols-1">
        <CountBox count={count} label={count === 1 ? "Team" : "Teams"} />
      </span>
    </span>
  );
}
