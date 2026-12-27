/** The top of a person's card, shared by members and join requests: the picture and the details beside it. */

import type { ReactElement, ReactNode } from "react";

import { PageCardIcon } from "../cards/pageCardIcons";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";
import { FadeInImage } from "../ui/FadeInImage";

/** The glass surface of a person's card. */
export const PERSON_CARD_CLASS = `w-full min-w-0 overflow-hidden rounded-[22px] text-white transition-colors hover:border-white/30 focus-within:border-white/40 ${DARK_GLASS_CLASS}`;

/** How many cards at the top of a list load their picture at once; the rest load when reached. */
export const EAGER_CARD_COUNT = 3;

interface PersonPictureProps {
  avatar: string | null;
  /** True for a card at the top of the list. */
  isEager: boolean;
}

/**
 * The square at the card's start side, cropped to cover it, or a person icon. It grows taller than square
 * only when the details beside it need more room.
 */
function PersonPicture({ avatar, isEager }: PersonPictureProps): ReactElement {
  return (
    <span className="relative flex aspect-square w-[45%] shrink-0 items-center justify-center self-stretch border-e border-white/10 bg-black/40">
      {avatar ? (
        // The name is written beside the picture, so the picture needs no text of its own.
        <FadeInImage
          src={avatar}
          alt=""
          isEager={isEager}
          frameClassName="absolute inset-0"
          className="size-full object-cover"
        />
      ) : (
        <PageCardIcon id="users" className="size-16 text-white/60" />
      )}
    </span>
  );
}

/**
 * The picture and, beside it, whatever describes the person. Put it in a flex row.
 *
 * @param props - The picture's URL (or null), whether to load it at once, and the details.
 * @returns The two columns.
 */
export function PersonCardSummary({ avatar, isEager, children }: PersonPictureProps & { children: ReactNode }): ReactElement {
  return (
    <>
      <PersonPicture avatar={avatar} isEager={isEager} />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 py-2.5 pe-1 ps-2">{children}</div>
    </>
  );
}
