/** The Members page's list: the academy's members, searched and loaded page by page. */

import { buildMembersUrl, listMembers, listNextMembers } from "../api/managerMembersApi";
import type { ManagerMemberRow } from "../api/managerMembersApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

/** Active members first (statuses sort alphabetically), newest first within each status. */
const ORDERING = "status,-joined_at";

const MEMBER_SOURCE: PagedListSource<ManagerMemberRow> = {
  noun: "members",
  buildUrl: (subdomain, { q, limit }) => buildMembersUrl(subdomain, { q, ordering: ORDERING, limit }),
  fetchPage: (url, signal) => listMembers(url, undefined, signal),
  fetchNextPage: listNextMembers,
};

/**
 * Keep the academy's member list for a search term.
 *
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @returns The list state and the actions to load more, refresh and retry.
 */
export function useMemberList(subdomain: string, term: string): PagedList<ManagerMemberRow> {
  return usePagedList(MEMBER_SOURCE, subdomain, term);
}
