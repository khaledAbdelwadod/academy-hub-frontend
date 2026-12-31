/** API layer for the team form's pickers: this academy's active coaches or players, by name. */

import { apiRequest, pathFromUrl } from "./apiClient";
import type { MemberStatus } from "./managerMembersApi";

export type TeamRole = "coach" | "player";

/** A person who can be on a team. `id` is the membership id. */
export interface TeamPerson {
  id: number;
  first_name: string;
  last_name: string;
  avatar: string | null;
  /** Known for people already on a team; the picker's people are all active and may leave it out. */
  status?: MemberStatus;
}

export interface TeamOptionList {
  count: number;
  next: string | null;
  results: TeamPerson[];
}

/**
 * Build the path of the picker's list.
 *
 * @param subdomain - The academy's subdomain.
 * @param role - Coaches or players.
 * @param q - Search text for the name; "" for everyone.
 * @param limit - The page size.
 * @returns The path and query, starting with "/api/".
 */
export function buildTeamOptionsPath(
  subdomain: string,
  role: TeamRole,
  q: string,
  limit: string,
): string {
  const params = new URLSearchParams(q ? { role, q, limit } : { role, limit });
  return `/api/academies/${subdomain}/teams/member-options/?${params.toString()}`;
}

/**
 * List one page of the picker.
 *
 * @param path - From `buildTeamOptionsPath`, or a previous response's `next` link.
 * @param signal - Signal to cancel the request.
 * @returns The page of people.
 * @throws {ApiError} If the request fails.
 */
export async function listTeamOptions(path: string, signal: AbortSignal): Promise<TeamOptionList> {
  const response = await apiRequest("GET", pathFromUrl(path), {
    fallbackError: "Could not load the list.",
    signal,
  });
  return (await response.json()) as TeamOptionList;
}
