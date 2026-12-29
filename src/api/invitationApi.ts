/** API layer for the signed-in person's own invitations: listing, accepting and declining them. */

import { apiRequest, pathFromUrl } from "./apiClient";
import type { MemberRole } from "./managerMembersApi";

/** One open invitation: which academy asks the person to join, and as what. */
export interface MyInvitation {
  id: number;
  role: MemberRole;
  academy_name: string;
  academy_subdomain: string;
  academy_logo: string | null;
}

export interface MyInvitationPage {
  count: number;
  next: string | null;
  results: MyInvitation[];
}

/**
 * The address of the first page of the person's invitations.
 *
 * @param limit - Invitations per page (the server allows at most 50).
 * @returns The path and query.
 */
export function buildMyInvitationsPath(limit: string): string {
  const params = new URLSearchParams({ limit });
  return `/api/academies/invitations/?${params.toString()}`;
}

/**
 * Load one page of open invitations, newest first.
 *
 * @param url - A path from `buildMyInvitationsPath`, or a previous response's `next` link.
 * @param signal - Signal to cancel the request.
 * @returns The page.
 * @throws {ApiError} If the request fails.
 */
export async function listMyInvitations(url: string, signal: AbortSignal): Promise<MyInvitationPage> {
  const response = await apiRequest("GET", pathFromUrl(url), {
    fallbackError: "Could not load your invitations.",
    signal,
  });
  return (await response.json()) as MyInvitationPage;
}

/**
 * Accept an invitation; the person becomes a member at once.
 *
 * @param id - The invitation's id.
 * @throws {ApiError} If the server refuses; its status is 404 when the invitation is no longer available.
 */
export async function acceptInvitation(id: number): Promise<void> {
  await apiRequest("POST", `/api/academies/invitations/${id}/accept/`, {
    fallbackError: "Could not accept the invitation.",
  });
}

/**
 * Decline an invitation, which deletes it.
 *
 * @param id - The invitation's id.
 * @throws {ApiError} If the server refuses; its status is 404 when the invitation is no longer available.
 */
export async function declineInvitation(id: number): Promise<void> {
  await apiRequest("POST", `/api/academies/invitations/${id}/decline/`, {
    fallbackError: "Could not decline the invitation.",
  });
}
