/** The first card of the row: the Account window, with its main view and its settings view. */

import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import { useLogout } from "../../hooks/useLogout";
import { AccountMainView } from "../profile/AccountMainView";
import { AccountPanels } from "../profile/AccountPanels";
import { useAccountSettingsView } from "../profile/useAccountSettingsView";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { ArrowBackIcon } from "../ui/DirectionIcons";
import { CardScrollRegion } from "./CardScrollRegion";
import { CARD_SURFACE_CLASS } from "./cardStyles";

interface AccountCardProps {
  user: AuthUser;
  /** The user's roles at the current academy; empty on www, where no role chip is shown. */
  roles: string[];
}

/** The bar that stays over the settings while they scroll, with the Back button at its start. */
function SettingsBackBar({ onBack }: { onBack: () => void }): ReactElement {
  return (
    <div className="flex shrink-0 border-b border-white/10 px-2 py-1.5 sm:px-4">
      <button
        type="button"
        onClick={onBack}
        className={`flex min-h-11 items-center gap-2 rounded-xl px-3 text-base font-medium transition-colors hover:bg-white/10 ${DARK_FOCUS_RING_CLASS}`}
      >
        <ArrowBackIcon />
        Back
      </button>
    </div>
  );
}

/**
 * The account card. It opens on the main view (name, role, picture and actions); pressing an action swaps
 * it for the settings view, the three account panels under a Back button. Each view scrolls inside the card;
 * the scrolling area is where keyboard focus lands when the row moves here.
 *
 * @param props - The signed-in user and their academy roles.
 * @returns The card.
 */
export function AccountCard({ user, roles }: AccountCardProps): ReactElement {
  const logOut = useLogout();
  const { panel, leftPanel, isPressed, open, close } = useAccountSettingsView();

  return (
    <section
      aria-label={`Account: ${user.first_name} ${user.last_name}`}
      className={CARD_SURFACE_CLASS}
    >
      {panel === null ? (
        <CardScrollRegion label="Account details">
          <AccountMainView
            user={user}
            roles={roles}
            leftPanel={leftPanel}
            onOpen={open}
            onLogOut={logOut}
          />
        </CardScrollRegion>
      ) : (
        <>
          <SettingsBackBar onBack={close} />
          <CardScrollRegion label="Account settings">
            <AccountPanels panelToReveal={isPressed ? panel : null} />
          </CardScrollRegion>
        </>
      )}
    </section>
  );
}
