/** The Members page's list: the academy's members, searched, filtered by role and loaded page by page. */

import { buildMembersUrl, listMembers, listNextMembers } from "../api/managerMembersApi";
import type { ManagerMemberRow, MemberRole } from "../api/managerMembersApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

/** Active members first (statuses sort alphabetically), newest first within each status. */
const ORDERING = "status,-joined_at";

const MEMBER_SOURCE: PagedListSource<ManagerMemberRow, MemberRole> = {
  noun: "members",
  buildUrl: (subdomain, { q, filter, limit }) =>
    buildMembersUrl(subdomain, { q, role: filter, ordering: ORDERING, limit }),
  fetchPage: (url, signal) => listMembers(url, undefined, signal),
  fetchNextPage: listNextMembers,
};

/**
 * Keep the academy's member list for a search term and a role.
 *
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @returns The list state, the chosen role ("" for everyone) and the actions to filter, load more, refresh and retry.
 */
export function useMemberList(subdomain: string, term: string): PagedList<ManagerMemberRow, MemberRole> {
  return usePagedList(MEMBER_SOURCE, subdomain, term);
}
