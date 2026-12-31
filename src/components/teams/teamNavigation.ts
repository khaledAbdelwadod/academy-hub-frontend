/** The addresses of the team pages, and what a page is told about where it was opened from. */

import { PAGE_CARDS } from "../cards/cardCatalog";

export const NEW_TEAM_PATH = `${PAGE_CARDS.teams.path}/new`;

export function teamPath(teamId: number): string {
  return `${PAGE_CARDS.teams.path}/${teamId}`;
}

export function editTeamPath(teamId: number): string {
  return `${teamPath(teamId)}/edit`;
}

/**
 * A team id from the address.
 *
 * @param value - The raw route parameter.
 * @returns The id, or null when it is not digits only (no such team).
 */
export function parseTeamId(value: string | undefined): number | null {
  return value && /^\d{1,15}$/.test(value) ? Number(value) : null;
}

export interface TeamLinkState {
  /** Set when one step back in history is the Teams list. */
  fromTeams?: true;
  /** Set when one step back in history is the team's own page. */
  fromTeam?: true;
}

/**
 * Check the navigation state of a team page.
 *
 * @param state - The raw `location.state`, which the router types loosely.
 * @param flag - Which "opened from" to look for.
 * @returns True when the state says so.
 */
export function cameFrom(state: unknown, flag: keyof TeamLinkState): boolean {
  return (
    typeof state === "object" && state !== null && (state as Record<string, unknown>)[flag] === true
  );
}
