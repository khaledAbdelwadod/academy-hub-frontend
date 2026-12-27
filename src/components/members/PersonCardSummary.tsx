/** The top of a person's card, shared by members and join requests: the picture and the details beside it. */

import type { ReactElement, ReactNode } from "react";

import { PageCardIcon } from "../cards/pageCardIcons";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";

/** The glass surface of a person's card. */
export const PERSON_CARD_CLASS = `w-full min-w-0 overflow-hidden rounded-[22px] text-white transition-colors hover:border-white/30 focus-within:border-white/40 ${DARK_GLASS_CLASS}`;

/**
 * The square at the card's start side, cropped to cover it, or a person icon. It grows taller than square
 * only when the details beside it need more room.
 */
function PersonPicture({ avatar }: { avatar: string | null }): ReactElement {
  return (
    <span className="relative flex aspect-square w-[45%] shrink-0 items-center justify-center self-stretch border-e border-white/10 bg-black/40">
      {avatar ? (
        // The name is written beside the picture, so the picture needs no text of its own.
        <img src={avatar} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : (
        <PageCardIcon id="users" className="size-16 text-white/60" />
      )}
    </span>
  );
}

/**
 * The picture and, beside it, whatever describes the person. Put it in a flex row.
 *
 * @param props - The picture's URL (or null) and the details.
 * @returns The two columns.
 */
export function PersonCardSummary({ avatar, children }: { avatar: string | null; children: ReactNode }): ReactElement {
  return (
    <>
      <PersonPicture avatar={avatar} />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 py-2.5 pe-1 ps-2">{children}</div>
    </>
  );
}
