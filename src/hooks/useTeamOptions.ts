/** One picker's list of the team form: active coaches or players, searched and loaded page by page. */

import { buildTeamOptionsPath, listTeamOptions } from "../api/teamOptionsApi";
import type { TeamPerson, TeamRole } from "../api/teamOptionsApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

function optionSource(role: TeamRole, noun: string): PagedListSource<TeamPerson> {
  return {
    noun,
    buildUrl: (subdomain, { q, limit }) => buildTeamOptionsPath(subdomain, role, q, limit),
    fetchPage: listTeamOptions,
    fetchNextPage: listTeamOptions,
  };
}

/** Constants, because the list loads again when its source changes. */
const SOURCES: Record<TeamRole, PagedListSource<TeamPerson>> = {
  coach: optionSource("coach", "coaches"),
  player: optionSource("player", "players"),
};

/**
 * Keep one picker's list.
 *
 * @param subdomain - The academy's subdomain.
 * @param role - Coaches or players.
 * @param term - What is in the picker's search box, as typed.
 * @returns The list state and the actions to load more and retry.
 */
export function useTeamOptions(
  subdomain: string,
  role: TeamRole,
  term: string,
): PagedList<TeamPerson> {
  return usePagedList(SOURCES[role], subdomain, term);
}
