/** The three numbers on the Members window: active players, coaches and admins. */

import type { ReactElement } from "react";

import type { MemberRole } from "../../api/managerMembersApi";
import { useMemberCounts } from "../../hooks/useMemberCounts";
import { CountBox } from "./CountBox";

const BOXES: ReadonlyArray<{ role: MemberRole; label: string }> = [
  { role: "player", label: "Players" },
  { role: "coach", label: "Coaches" },
  { role: "admin", label: "Admins" },
];

/**
 * The window's main content: three large boxes, side by side when the card is wide enough for them and
 * stacked full width otherwise (a phone held upright).
 *
 * @param props - The academy's subdomain.
 * @returns The boxes.
 */
export function MemberCountBoxes({ subdomain }: { subdomain: string }): ReactElement {
  const counts = useMemberCounts(subdomain);

  return (
    <span className="@container my-auto block w-full max-w-4xl shrink-0 py-3">
      <span className="grid grid-cols-1 gap-3 @min-[28rem]:grid-cols-3 @min-[44rem]:gap-5">
        {BOXES.map(({ role, label }) => (
          <CountBox key={role} count={counts[role]} label={label} />
        ))}
      </span>
    </span>
  );
}
