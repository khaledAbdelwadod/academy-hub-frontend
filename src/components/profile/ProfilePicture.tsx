/** The signed-in user's picture, shown large at the top of the Account window. */

import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";

/** A square of up to 240 px; `shrink-0` keeps the scrolling column from squashing it. */
const FRAME_CLASS =
  "aspect-square w-full max-w-60 shrink-0 self-center rounded-3xl border border-white/10";

/**
 * The uploaded picture, or large initials on a dark panel of the same size.
 *
 * @param props - The signed-in user.
 * @returns The picture or the initials.
 */
export function ProfilePicture({ user }: { user: AuthUser }): ReactElement {
  if (user.avatar) {
    return (
      <img src={user.avatar} alt="Your profile picture" className={`${FRAME_CLASS} object-cover`} />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${FRAME_CLASS} flex items-center justify-center bg-black/40 text-7xl font-semibold`}
    >
      {`${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase()}
    </div>
  );
}
