/** The first card of the row: who is signed in, their picture, the account forms, and Log out. */

import { useId } from "react";
import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import { useLogout } from "../../hooks/useLogout";
import { AccountPanels } from "../profile/AccountPanels";
import { ProfilePicture } from "../profile/ProfilePicture";
import { DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { CardScrollRegion } from "./CardScrollRegion";
import { CARD_SURFACE_CLASS } from "./cardStyles";

interface AccountCardProps {
  user: AuthUser;
  /** The user's roles at the current academy; empty on www, where no role chip is shown. */
  roles: string[];
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/**
 * The account card: name, role chip, large picture, the three account panels and Log out. Its content
 * scrolls inside the card; the scrolling area is where keyboard focus lands when the row moves here.
 *
 * @param props - The signed-in user and their academy roles.
 * @returns The card.
 */
export function AccountCard({ user, roles }: AccountCardProps): ReactElement {
  const nameId = useId();
  const logOut = useLogout();

  return (
    <section aria-labelledby={nameId} className={CARD_SURFACE_CLASS}>
      <CardScrollRegion label="Account details">
        <div className="flex flex-col items-center gap-2 text-center">
          <h2
            id={nameId}
            className="text-[1.375rem] font-semibold leading-tight [overflow-wrap:anywhere]"
          >
            <span className="sr-only">Account: </span>
            {user.first_name} {user.last_name}
          </h2>
          {roles.length > 0 && (
            <span
              className={`rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wide ${DARK_MUTED_TEXT_CLASS}`}
            >
              {roles.map(capitalize).join(" · ")}
            </span>
          )}
        </div>

        <ProfilePicture user={user} />
        <AccountPanels />

        <button
          type="button"
          onClick={logOut}
          className={`min-h-[52px] w-full shrink-0 self-center rounded-xl border border-white/20 bg-white/5 px-6 text-base font-medium transition-colors hover:bg-white/10 sm:w-60 ${DARK_FOCUS_RING_CLASS}`}
        >
          Log out
        </button>
      </CardScrollRegion>
    </section>
  );
}
