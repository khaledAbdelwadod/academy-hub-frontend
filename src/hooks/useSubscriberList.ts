/** The Subscribers list: the academy's plan subscriptions, searched, filtered and loaded page by page. */

import { buildSubscribersPath, listSubscribers } from "../api/academySubscriptionApi";
import type { Subscription } from "../api/subscriptionApi";
import { usePagedList } from "./usePagedList";
import type { PagedList, PagedListSource } from "./usePagedList";

/** The plan and status filters as the one string the paged list keeps: "<plan id>|<status>", "" for neither. */
export function subscriberFilter(plan: string, status: string): string {
  return plan || status ? `${plan}|${status}` : "";
}

const SUBSCRIBER_SOURCE: PagedListSource<Subscription, string> = {
  noun: "subscriptions",
  buildUrl: (subdomain, { q, filter, limit }) => {
    const [plan = "", status = ""] = filter.split("|");
    return buildSubscribersPath(subdomain, { q, plan, status, limit });
  },
  fetchPage: listSubscribers,
  fetchNextPage: listSubscribers,
};

/**
 * Keep the academy's subscriber list for a search term and the two filters.
 *
 * @param subdomain - The academy's subdomain.
 * @param term - What is in the search box, as typed.
 * @param initialFilter - The filter to start with, from `subscriberFilter`.
 * @returns The list state and the actions to filter, load more, refresh and retry.
 */
export function useSubscriberList(
  subdomain: string,
  term: string,
  initialFilter: string,
): PagedList<Subscription, string> {
  return usePagedList(SUBSCRIBER_SOURCE, subdomain, term, initialFilter);
}
