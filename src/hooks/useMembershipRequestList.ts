/** The Membership Requests page's list: pending requests, searched and loaded page by page. */

import {
  buildMembershipRequestsUrl,
  listMembershipRequests,
  listNextMembershipRequests,
} from "../api/managerMembershipRequestsApi";
import type { ManagerMembershipRequestRow } from "../api/managerMembershipRequestsApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

const REQUEST_SOURCE: PagedListSource<ManagerMembershipRequestRow> = {
  noun: "membership requests",
  buildUrl: buildMembershipRequestsUrl,
  fetchPage: (url, signal) => listMembershipRequests(url, undefined, signal),
  fetchNextPage: listNextMembershipRequests,
};

/**
 * Keep the academy's pending join requests for a search term.
 *
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @returns The list state and the actions to load more, refresh and retry.
 */
export function useMembershipRequestList(subdomain: string, term: string): PagedList<ManagerMembershipRequestRow> {
  return usePagedList(REQUEST_SOURCE, subdomain, term);
}
