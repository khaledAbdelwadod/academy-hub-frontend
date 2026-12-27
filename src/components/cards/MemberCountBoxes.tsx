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

/** The height of the number's line, the same for the number and its placeholder so nothing jumps. */
const COUNT_LINE_CLASS = "flex h-14 items-center @min-[44rem]:h-20";

/** The big number, a quiet placeholder while it loads, or a dash when it could not be loaded. */
function CountValue({ count }: { count: MemberCount }): ReactElement {
  if (count === "loading") {
    return (
      <span className={COUNT_LINE_CLASS}>
        <span className="h-10 w-16 rounded-lg bg-white/10 motion-safe:animate-pulse" />
        <span className="sr-only">Loading</span>
      </span>
    );
  }
  return (
    <span className={`${COUNT_LINE_CLASS} text-5xl font-bold leading-none @min-[44rem]:text-7xl`}>
      {count === "error" ? "–" : count}
    </span>
  );
}

/**
 * The window's main content: three large boxes, side by side when the card is wide enough for them and
 * stacked full width otherwise (a phone held upright). They sit inside the card's link, so they are built
 * from spans and are read as part of the link's name.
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
          <span
            key={role}
            className={`flex flex-col items-center ${DARK_PANEL_CLASS} px-3! py-4! @min-[44rem]:py-10!`}
          >
            <CountValue count={counts[role]} />
            <span className={`text-lg @min-[44rem]:text-2xl ${DARK_MUTED_TEXT_CLASS}`}>{label} </span>
          </span>
        ))}
      </span>
    </span>
  );
}
