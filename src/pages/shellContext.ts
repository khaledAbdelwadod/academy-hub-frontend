/** What AppShell hands down to the card row page through the router's outlet. */

import type { ReactNode } from "react";
import { useOutletContext } from "react-router-dom";

import type { RailAcademy } from "../components/cards";
import type { AccountWindowName } from "../components/profile/AccountWindows";
import type { AcademyMembershipState } from "../hooks/useAcademyMembership";

export interface ShellContext {
  /** The membership check AppShell already ran, so the card row does not wait for a second one. */
  membership: AcademyMembershipState;
  /** The last page the user was on before the card row, or null. */
  lastPagePath: string | null;
  /** Opens an account window over the cards; `opener` gets focus back when it closes. */
  onOpenAccountWindow: (name: AccountWindowName, opener: HTMLElement) => void;
  /** The academy whose logo heads the card row's rail; null on www and for a non-member. */
  cardRowAcademy: RailAcademy | null;
  /** The notification bell for the card row's top bar, or null when there is none. */
  cardRowBell: ReactNode;
}

/** Navigation state set when the warning strip's "View" is pressed: show the Home card's subscriptions. */
export interface HomeRouteState {
  showSubscriptions?: boolean;
}

/**
 * Read the shell's shared values inside a route rendered by AppShell.
 *
 * @returns The membership, last page, account-window opener, and the card row's logo and bell.
 */
export function useShellContext(): ShellContext {
  return useOutletContext<ShellContext>();
}

/**
 * Check the navigation state of the card row's address.
 *
 * @param state - The raw `location.state`, which the router types loosely.
 * @returns True when the state asks to show the subscriptions block.
 */
export function wantsSubscriptions(state: unknown): boolean {
  return (
    typeof state === "object" &&
    state !== null &&
    "showSubscriptions" in state &&
    state.showSubscriptions === true
  );
}
