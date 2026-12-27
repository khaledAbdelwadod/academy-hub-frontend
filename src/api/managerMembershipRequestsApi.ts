/** API layer for an academy manager reviewing pending join requests. */

import type { Gender } from "../utils/gender";
import { pathFromUrl } from "./apiClient";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not set");
}

/** One of the academy's configured questions, paired with this applicant's answer. */
export interface JoinRequestAnswerEntry {
  field_id: number;
  label: string;
  answer: string;
}

/** A pending join request: the applicant's account details plus their form answers. */
export interface ManagerMembershipRequestRow {
  id: number;
  user_id: number;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  /** Empty for accounts created before gender was collected. */
  gender: Gender | "";
  /** The profile picture's URL, or null when the applicant has none. */
  avatar: string | null;
  role: string;
  joined_at: string;
  answers: JoinRequestAnswerEntry[];
}

export interface ManagerMembershipRequestList {
  count: number;
  next: string | null;
  previous: string | null;
  results: ManagerMembershipRequestRow[];
}

/** Search text and page size; empty/undefined values are omitted. */
export interface ManagerMembershipRequestQuery {
  /** One search across name, email and phone; every word must match. */
  q?: string;
  /** Page size (the server's default is 20). */
  limit?: string;
}

export class ManagerMembershipRequestsError extends Error {}

/**
 * Build the membership-requests-list URL for a given academy and search.
 *
 * @param subdomain - The academy's subdomain.
 * @param query - Search text and/or page size.
 * @returns The full request URL, with only the non-empty query params included.
 */
export function buildMembershipRequestsUrl(subdomain: string, query: ManagerMembershipRequestQuery): string {
  const params = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });
  const queryString = params.toString();
  return `${API_BASE_URL}/api/academies/${subdomain}/membership-requests/${queryString ? `?${queryString}` : ""}`;
}

/**
 * List an academy's pending join requests (paginated), for that academy's manager.
 *
 * @param url - Optional full URL (from a previous response's `next`/`previous`, or `buildMembershipRequestsUrl`).
 * @param subdomain - The academy's subdomain, required if `url` is omitted.
 * @param signal - Optional signal to cancel the request.
 * @returns A page of pending requests, each with its applicant's form answers.
 * @throws {ManagerMembershipRequestsError} If the request fails.
 */
export async function listMembershipRequests(
  url?: string,
  subdomain?: string,
  signal?: AbortSignal,
): Promise<ManagerMembershipRequestList> {
  const target = url ?? (subdomain ? buildMembershipRequestsUrl(subdomain, {}) : undefined);
  if (!target) {
    throw new ManagerMembershipRequestsError("No academy specified.");
  }
  const response = await fetch(target, { credentials: "include", signal });
  if (!response.ok) {
    throw new ManagerMembershipRequestsError("Could not load membership requests.");
  }
  return (await response.json()) as ManagerMembershipRequestList;
}

/**
 * Load the page a previous response's `next` link points to.
 *
 * Only the link's path and query are used, so the request always goes to the configured API host.
 *
 * @param next - The `next` URL of the page before.
 * @param signal - Signal to cancel the request.
 * @returns The following page of requests.
 * @throws {ManagerMembershipRequestsError} If the request fails.
 */
export async function listNextMembershipRequests(
  next: string,
  signal: AbortSignal,
): Promise<ManagerMembershipRequestList> {
  return listMembershipRequests(`${API_BASE_URL}${pathFromUrl(next)}`, undefined, signal);
}

/**
 * Count an academy's pending join requests. Asks for one row and reads the total.
 *
 * @param subdomain - The academy's subdomain.
 * @param signal - Signal to cancel the request.
 * @returns The number of pending requests.
 * @throws {ManagerMembershipRequestsError} If the request fails or the answer has no count.
 */
export async function countMembershipRequests(subdomain: string, signal: AbortSignal): Promise<number> {
  const url = buildMembershipRequestsUrl(subdomain, { limit: "1" });
  const { count } = await listMembershipRequests(url, undefined, signal);
  if (typeof count !== "number") {
    throw new ManagerMembershipRequestsError("Could not count membership requests.");
  }
  return count;
}
