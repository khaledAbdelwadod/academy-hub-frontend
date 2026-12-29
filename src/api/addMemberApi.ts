/** API layer of the Add member page: searching people, and adding or inviting one. */

import type { Gender } from "../utils/gender";
import { apiRequest, pathFromUrl } from "./apiClient";
import type { ManagerMemberRow, MemberRole, MemberStatus } from "./managerMembersApi";

/** A person found by the search, with their membership at this academy. */
export interface UserSearchCard {
  /** The user's id. */
  id: number;
  first_name: string;
  last_name: string;
  /** Masked by the server when `details_hidden`, unless the full value was searched for. */
  email: string;
  phone: string;
  /** Null when `details_hidden`. */
  date_of_birth: string | null;
  gender: Gender | "" | null;
  avatar: string | null;
  /** Null for someone with no membership at this academy. */
  membership_status: MemberStatus | null;
  membership_role: MemberRole | "parent" | "manager" | null;
  /** True for a stranger or an invited person. */
  details_hidden: boolean;
}

export interface UserSearchPage {
  count: number;
  next: string | null;
  results: UserSearchCard[];
}

/**
 * Build the address of a people search.
 *
 * @param subdomain - The academy's subdomain.
 * @param q - The search text: a name, email or phone.
 * @param limit - The page size (the server gives at most 20).
 * @returns The path and query.
 */
export function buildUserSearchPath(subdomain: string, q: string, limit: string): string {
  const params = new URLSearchParams({ q, limit });
  return `/api/academies/${subdomain}/members/search/?${params.toString()}`;
}

/**
 * Fetch one page of a people search.
 *
 * @param url - A path from `buildUserSearchPath`, or a previous page's `next` link.
 * @param signal - Signal to cancel the request.
 * @returns The page.
 * @throws {ApiError} If the request fails; its status is 429 after too many searches.
 */
export async function searchUsers(url: string, signal: AbortSignal): Promise<UserSearchPage> {
  const response = await apiRequest("GET", pathFromUrl(url), {
    fallbackError: "Could not search.",
    signal,
  });
  return (await response.json()) as UserSearchPage;
}

/**
 * Add a person who is already linked to the academy as an active member.
 *
 * @param subdomain - The academy's subdomain.
 * @param userId - The user to add.
 * @param role - The role to add them as.
 * @returns The member row.
 * @throws {ApiError} If the server refuses; its status is 429 over the hourly limit.
 */
export async function addMember(
  subdomain: string,
  userId: number,
  role: MemberRole,
): Promise<ManagerMemberRow> {
  const response = await apiRequest("POST", `/api/academies/${subdomain}/members/add/`, {
    body: { user_id: userId, role },
    fallbackError: "Could not add that member.",
  });
  return (await response.json()) as ManagerMemberRow;
}

/**
 * Invite a person with no membership at the academy; they join only if they accept.
 *
 * @param subdomain - The academy's subdomain.
 * @param userId - The user to invite.
 * @param role - The role offered.
 * @returns The invited member row, with its private details hidden.
 * @throws {ApiError} If the server refuses; its status is 429 over the hourly limit.
 */
export async function inviteMember(
  subdomain: string,
  userId: number,
  role: MemberRole,
): Promise<ManagerMemberRow> {
  const response = await apiRequest("POST", `/api/academies/${subdomain}/members/invite/`, {
    body: { user_id: userId, role },
    fallbackError: "Could not invite that person.",
  });
  return (await response.json()) as ManagerMemberRow;
}
