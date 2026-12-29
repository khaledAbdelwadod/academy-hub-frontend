/** A quiet way to sign out from a screen that has no top bar menu around it. */

import type { ReactElement } from "react";

import { useLogout } from "../../hooks/useLogout";

/** The look of a quiet underlined link on a screen's background. */
export const QUIET_LINK_CLASS =
  "mt-6 text-xs font-bold uppercase tracking-wider text-white underline decoration-transparent underline-offset-4 transition-colors hover:decoration-current [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]";

/**
 * The "Log out" link.
 *
 * @returns The button.
 */
export function LogOutLink(): ReactElement {
  const logOut = useLogout();

  return (
    <button type="button" onClick={logOut} className={QUIET_LINK_CLASS}>
      Log out
    </button>
  );
}
