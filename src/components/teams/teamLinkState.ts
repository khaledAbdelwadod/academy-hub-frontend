/** Navigation state that tells a team's page it was opened from the Teams list. */

export interface TeamLinkState {
  fromTeams: true;
}

/**
 * Check the navigation state of a team's page.
 *
 * @param state - The raw `location.state`, which the router types loosely.
 * @returns True when the page was opened from the list, so one step back in history is the list.
 */
export function isFromTeams(state: unknown): boolean {
  return (
    typeof state === "object" && state !== null && "fromTeams" in state && state.fromTeams === true
  );
}
