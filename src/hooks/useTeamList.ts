/** The Teams page's list: the academy's teams, loaded page by page. */

import { buildTeamsPath, listTeams } from "../api/teamApi";
import type { Team } from "../api/teamApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

const TEAM_SOURCE: PagedListSource<Team> = {
  noun: "teams",
  // The list has no search or filter, so only the page size is sent.
  buildUrl: (subdomain, { limit }) => buildTeamsPath(subdomain, limit),
  fetchPage: listTeams,
  fetchNextPage: listTeams,
};

/**
 * Keep the academy's team list.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The list state and the actions to load more, refresh and retry.
 */
export function useTeamList(subdomain: string): PagedList<Team> {
  return usePagedList(TEAM_SOURCE, subdomain, "");
}
