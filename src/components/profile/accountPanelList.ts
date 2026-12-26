/** The panels of the Account window's settings view: their ids and titles, in display order. */

export const ACCOUNT_PANEL_IDS = ["profile", "info", "password"] as const;

export type AccountPanelId = (typeof ACCOUNT_PANEL_IDS)[number];

export const ACCOUNT_PANEL_TITLES: Record<AccountPanelId, string> = {
  profile: "My Profile",
  info: "Account Info",
  password: "Change Password",
};

/**
 * Whether a value of unknown origin (e.g. read from the history entry) names a panel.
 *
 * @param value - The value to check.
 * @returns True for one of the panel ids.
 */
export function isAccountPanelId(value: unknown): value is AccountPanelId {
  return ACCOUNT_PANEL_IDS.some((id) => id === value);
}
