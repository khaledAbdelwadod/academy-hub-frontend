/** The signed-in user's picture, shown large at the top of the Account window. */

import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import { PageCardIcon } from "../cards/pageCardIcons";
import { FadeInImage } from "../ui/FadeInImage";

/** A square of up to 240 px; `shrink-0` keeps the scrolling column from squashing it. */
const FRAME_CLASS =
  "relative flex aspect-square w-full max-w-60 shrink-0 items-center justify-center self-center " +
  "overflow-hidden rounded-3xl border border-white/10 bg-black/40";

/**
 * The uploaded picture covering the whole box, or a person icon in a box of the same size.
 *
 * The picture is taken out of the flow and stretched over the box, so its own width and height can never
 * change the box or leave part of it empty.
 *
 * @param props - The signed-in user.
 * @returns The framed picture or icon.
 */
export function ProfilePicture({ user }: { user: AuthUser }): ReactElement {
  return (
    <div className={FRAME_CLASS}>
      {user.avatar ? (
        // Lazy: the Account card is off the first screen of the card row.
        <FadeInImage
          src={user.avatar}
          alt="Your profile picture"
          frameClassName="absolute inset-0"
          className="size-full object-cover object-center"
        />
      ) : (
        <PageCardIcon id="users" className="size-1/2 text-white/70" />
      )}
    </div>
  );
}
