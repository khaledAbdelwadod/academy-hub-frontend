/** The first card of the row: the Account window, with its main view and its settings view. */

import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import { useLogout } from "../../hooks/useLogout";
import { AccountMainView } from "../profile/AccountMainView";
import { AccountPanels } from "../profile/AccountPanels";
import type { AccountSettingsViewControls } from "../profile/useAccountSettingsView";
import { CardScrollRegion } from "./CardScrollRegion";
import { CARD_SURFACE_CLASS } from "./cardStyles";

interface AccountCardProps {
  user: AuthUser;
  /** The user's roles at the current academy; empty on www, where no role chip is shown. */
  roles: string[];
  /** Which view is showing, and how to open the settings. The way back is in the row's top bar. */
  view: AccountSettingsViewControls;
}

/**
 * The account card. It opens on the main view (name, role, picture and actions); pressing an action swaps
 * it for the settings view, the three account panels. Each view scrolls inside the card; the scrolling area
 * is where keyboard focus lands when the row moves here.
 *
 * @param props - The signed-in user, their academy roles, and the view controls.
 * @returns The card.
 */
export function AccountCard({ user, roles, view }: AccountCardProps): ReactElement {
  const logOut = useLogout();
  const { panel, leftPanel, isPressed, open } = view;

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
        <CardScrollRegion label="Account settings">
          <AccountPanels panelToReveal={isPressed ? panel : null} />
        </CardScrollRegion>
      )}
    </section>
  );
}
