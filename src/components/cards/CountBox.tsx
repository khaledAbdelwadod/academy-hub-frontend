/** One large number with its name, as shown inside a page card. */

import type { ReactElement } from "react";

import type { MemberCount } from "../../hooks/useMemberCounts";
import { DARK_MUTED_TEXT_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";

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
 * A box with a number over its name. It sits inside the card's link, so it is built from spans and is read
 * as part of the link's name. Its sizes follow the nearest `@container` above it.
 *
 * @param props - The number (or its loading or error state) and what it counts.
 * @returns The box.
 */
export function CountBox({ count, label }: { count: MemberCount; label: string }): ReactElement {
  return (
    <span className={`flex flex-col items-center ${DARK_PANEL_CLASS} px-3! py-4! @min-[44rem]:py-10!`}>
      <CountValue count={count} />
      <span className={`text-center text-lg @min-[44rem]:text-2xl ${DARK_MUTED_TEXT_CLASS}`}>{label} </span>
    </span>
  );
}
