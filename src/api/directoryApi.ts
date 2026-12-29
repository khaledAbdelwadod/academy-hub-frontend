/** API layer for browsing the academies: the directory list and one academy's page. */

import { apiRequest, pathFromUrl } from "./apiClient";
import type { MyInvitation } from "./invitationApi";

/** The server's limit on a search text. */
const MAX_SEARCH_LENGTH = 100;

export interface DirectoryAcademy {
  id: number;
  name: string;
  subdomain: string;
  logo: string | null;
  login_background_video: string | null;
  /** "" when the academy has not written one. */
  description: string;
}

export interface DirectoryPage {
  count: number;
  next: string | null;
  results: DirectoryAcademy[];
}

/** How the signed-in person stands with an academy. */
export type ViewerStatus = "none" | "requested" | "invited" | "member" | "suspended";

export interface AcademyBranch {
  id: number;
  name: string;
  address: string;
  google_maps_url: string;
}

/** What any signed-in person sees of one academy. Text fields are empty when not filled in. */
export interface AcademyAbout {
  name: string;
  subdomain: string;
  logo: string | null;
  login_background_video: string | null;
  description: string;
  address: string;
  google_maps_url: string;
  contact_phone: string;
  contact_email: string;
  branches: AcademyBranch[];
  viewer: {
    status: ViewerStatus;
    invitation: Pick<MyInvitation, "id" | "role"> | null;
  };
}

/**
 * The address of the first page of the academies list.
 *
 * @param q - Part of an academy's name; "" for all.
 * @param limit - Academies per page (the server allows at most 50).
 * @returns The path and query.
 */
export function buildDirectoryPath(q: string, limit: string): string {
  const params = new URLSearchParams({ limit });
  if (q) params.set("q", q.slice(0, MAX_SEARCH_LENGTH));
  return `/api/academies/directory/?${params.toString()}`;
}

/**
 * Load one page of the academies list, ordered by name.
 *
 * @param url - A path from `buildDirectoryPath`, or a previous response's `next` link.
 * @param signal - Signal to cancel the request.
 * @returns The page.
 * @throws {ApiError} If the request fails.
 */
export async function listDirectoryAcademies(url: string, signal: AbortSignal): Promise<DirectoryPage> {
  const response = await apiRequest("GET", pathFromUrl(url), {
    fallbackError: "Could not load academies.",
    signal,
  });
  return (await response.json()) as DirectoryPage;
}

/**
 * Load one academy's page.
 *
 * @param subdomain - The academy's subdomain, which may come from the address bar.
 * @param signal - Signal to cancel the request.
 * @returns The academy.
 * @throws {ApiError} If the request fails; its status is 404 for an unknown or inactive academy.
 */
export async function fetchAcademyAbout(subdomain: string, signal: AbortSignal): Promise<AcademyAbout> {
  const path = `/api/academies/${encodeURIComponent(subdomain)}/about/`;
  const response = await apiRequest("GET", path, { fallbackError: "Could not load this academy.", signal });
  return (await response.json()) as AcademyAbout;
}
