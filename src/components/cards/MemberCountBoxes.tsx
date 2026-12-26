/** The three numbers on the Members window: active players, coaches and admins. */

import type { ReactElement } from "react";

import type { MemberRole } from "../../api/managerMembersApi";
import { useMemberCounts } from "../../hooks/useMemberCounts";
import type { MemberCount } from "../../hooks/useMemberCounts";
import { DARK_MUTED_TEXT_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";

const BOXES: ReadonlyArray<{ role: MemberRole; label: string }> = [
  { role: "player", label: "Players" },
  { role: "coach", label: "Coaches" },
  { role: "admin", label: "Admins" },
];

/** The big number, a quiet placeholder while it loads, or a dash when it could not be loaded. */
function CountValue({ count }: { count: MemberCount }): ReactElement {
  if (count === "loading") {
    return (
      <span className="flex h-9 items-center">
        <span className="h-6 w-10 rounded-md bg-white/10 motion-safe:animate-pulse" />
        <span className="sr-only">Loading</span>
      </span>
    );
  }
  return <span className="text-3xl font-bold leading-9">{count === "error" ? "–" : count}</span>;
}

/**
 * Three boxes, side by side when the card is wide enough for them and stacked otherwise. They sit
 * inside the card's link, so they are built from spans and are read as part of the link's name.
 *
 * @param props - The academy's subdomain.
 * @returns The boxes.
 */
export function MemberCountBoxes({ subdomain }: { subdomain: string }): ReactElement {
  const counts = useMemberCounts(subdomain);

  return (
    <span className="@container mb-5 block w-full max-w-md shrink-0">
      <span className="grid grid-cols-1 gap-2 @min-[15rem]:grid-cols-3">
        {BOXES.map(({ role, label }) => (
          <span key={role} className={`flex flex-col items-center ${DARK_PANEL_CLASS} px-2! py-3!`}>
            <CountValue count={counts[role]} />
            <span className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>{label} </span>
          </span>
        ))}
      </span>
    </span>
  );
}
