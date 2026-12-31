/** The Teams page's list: the academy's teams, searched and loaded page by page. */

import { buildTeamsPath, listTeams } from "../api/teamApi";
import type { Team } from "../api/teamApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

const TEAM_SOURCE: PagedListSource<Team> = {
  noun: "teams",
  buildUrl: (subdomain, { q, limit }) => buildTeamsPath(subdomain, limit, q),
  fetchPage: listTeams,
  fetchNextPage: listTeams,
};

/**
 * Keep the academy's team list for a search term.
 *
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @returns The list state and the actions to load more, refresh and retry.
 */
export function useTeamList(subdomain: string, term: string): PagedList<Team> {
  return usePagedList(TEAM_SOURCE, subdomain, term);
}
