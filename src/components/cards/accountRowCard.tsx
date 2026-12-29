/** The account window as a card of a row: the same in the member row and on a non-member's academy page. */

import type { AuthUser } from "../../api/authApi";
import type { AccountSettingsViewControls } from "../profile/useAccountSettingsView";
import { AccountCard } from "./AccountCard";
import type { RowCard } from "./CardRow";
import { AccountIcon } from "./pageCardIcons";

/**
 * Describe the account card.
 *
 * @param user - The signed-in user.
 * @param roles - Their roles at the current academy; empty where they have none.
 * @param view - The account window's view, held by the row's host so the top bar can show its Back button.
 * @param iconClassName - The size of the icon in the rail.
 * @returns The card.
 */
export function accountRowCard(
  user: AuthUser,
  roles: string[],
  view: AccountSettingsViewControls,
  iconClassName: string,
): RowCard {
  return {
    id: "account",
    label: "Account",
    title: "Account",
    icon: <AccountIcon className={iconClassName} />,
    onBack: view.panel === null ? undefined : view.close,
    content: <AccountCard user={user} roles={roles} view={view} />,
  };
}
