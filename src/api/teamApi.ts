/** API layer for an academy manager/admin managing their academy's teams. */

import type { TeamGender } from "../utils/gender";
import { ApiError, apiRequest, pathFromUrl } from "./apiClient";
import type { MemberStatus, ManagerMemberRow } from "./managerMembersApi";

/** A minimal member summary - used for a team's coach and roster display. */
export interface TeamMemberSummary {
  id: number;
  first_name: string;
  last_name: string;
}

/** A team's coach in the list: by name and picture. */
export interface TeamCoach extends TeamMemberSummary {
  /** The profile picture's URL, or null when the coach has none. */
  avatar: string | null;
}

/** A team as the list and the write responses send it. */
export interface Team {
  id: number;
  name: string;
  description: string;
  /** Empty for teams created before gender was collected. */
  gender: TeamGender | "";
  /** The team's own picture, or null when it has none. */
  image: string | null;
  coach: TeamCoach | null;
  player_count: number;
  created_at: string;
}

/** A coach's or player's card on a team's page. Its `id` is the membership id, as in the form. */
export interface TeamMemberCard extends TeamCoach {
  user_id: number;
  role: ManagerMemberRow["role"];
  status: MemberStatus;
  email: string;
  phone: string;
  /** True for an invited person: the email and phone are masked. */
  details_hidden: boolean;
}

/** One team with its coach and players as cards. */
export interface TeamDetail extends Team {
  coach: TeamMemberCard | null;
  players: TeamMemberCard[];
}

export interface TeamList {
  count: number;
  next: string | null;
  previous: string | null;
  results: Team[];
}

export interface TeamInput {
  name: string;
  gender: TeamGender;
  description?: string;
  coach_id?: number | null;
  player_ids?: number[];
}

/** A refused team write: its message, and which value the server refused, when it says. */
export class TeamError extends Error {
  readonly field: TeamField | null;

  constructor(message: string, field: TeamField | null = null) {
    super(message);
    this.field = field;
  }
}

const TEAM_FIELDS = ["name", "gender", "description", "coach_id", "player_ids", "image"] as const;

export type TeamField = (typeof TEAM_FIELDS)[number];

/** The server's refusal as an error: its `detail`, else the first message of a team field. */
function toTeamError(error: ApiError, fallback: string): TeamError {
  // Without a status there was no answer to read (no CSRF token): the message already says so.
  if (error.status === null) return new TeamError(error.message);
  const { body } = error;
  if (body && typeof body === "object") {
    for (const key of ["detail", ...TEAM_FIELDS] as const) {
      const value = (body as Record<string, unknown>)[key];
      const message: unknown = Array.isArray(value) ? value[0] : value;
      if (typeof message === "string") return new TeamError(message, key === "detail" ? null : key);
    }
  }
  return new TeamError(fallback);
}

/** A write through the shared client, with its refusal turned into a `TeamError` that names the field. */
async function writeTeam(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  fallbackError: string,
  body?: TeamInput | Partial<TeamInput> | FormData,
): Promise<Response> {
  try {
    return await apiRequest(method, path, { fallbackError, body });
  } catch (error) {
    throw error instanceof ApiError ? toTeamError(error, fallbackError) : error;
  }
}

/**
 * Build the path of an academy's team list.
 *
 * @param subdomain - The academy's subdomain.
 * @param limit - The page size.
 * @param q - Search text for the team's or the coach's name; "" for every team.
 * @returns The path and query, starting with "/api/".
 */
export function buildTeamsPath(subdomain: string, limit: string, q = ""): string {
  const params = new URLSearchParams(q ? { q, limit } : { limit });
  return `/api/academies/${subdomain}/teams/?${params.toString()}`;
}

/**
 * List one page of an academy's teams.
 *
 * @param path - From `buildTeamsPath`, or a previous response's `next` link.
 * @param signal - Signal to cancel the request.
 * @returns The page of teams and the total number.
 * @throws {ApiError} If the request fails.
 */
export async function listTeams(path: string, signal: AbortSignal): Promise<TeamList> {
  // Only the path and query of a `next` link are kept, so the request goes to the configured API host.
  const response = await apiRequest("GET", pathFromUrl(path), { fallbackError: "Could not load teams.", signal });
  return (await response.json()) as TeamList;
}

/**
 * Count an academy's teams. Asks for one row and reads the total.
 *
 * @param subdomain - The academy's subdomain.
 * @param signal - Signal to cancel the request.
 * @returns The number of teams.
 * @throws {ApiError | TeamError} If the request fails or the answer has no count.
 */
export async function countTeams(subdomain: string, signal: AbortSignal): Promise<number> {
  const { count } = await listTeams(buildTeamsPath(subdomain, "1"), signal);
  if (typeof count !== "number") {
    throw new TeamError("Could not count teams.");
  }
  return count;
}

/**
 * Load one team with its coach's and players' cards.
 *
 * @param subdomain - The academy's subdomain.
 * @param teamId - The team's id.
 * @param signal - Signal to cancel the request.
 * @returns The team.
 * @throws {ApiError} If the request fails; its status is 404 when there is no such team.
 */
export async function getTeam(subdomain: string, teamId: number, signal: AbortSignal): Promise<TeamDetail> {
  const path = `/api/academies/${subdomain}/teams/${teamId}/`;
  const response = await apiRequest("GET", path, { fallbackError: "Could not load that team.", signal });
  return (await response.json()) as TeamDetail;
}

/**
 * Create a new team.
 *
 * @param subdomain - The academy's subdomain.
 * @param data - The team's name, and optionally its description, coach, and player roster.
 * @returns The created team.
 * @throws {TeamError} If the request is invalid or fails.
 */
export async function createTeam(subdomain: string, data: TeamInput): Promise<Team> {
  const path = `/api/academies/${subdomain}/teams/`;
  const response = await writeTeam("POST", path, "Could not create that team.", data);
  return (await response.json()) as Team;
}

/**
 * Edit a team's fields and/or its coach/roster.
 *
 * @param subdomain - The academy's subdomain.
 * @param teamId - The team's id.
 * @param data - Any subset of the editable fields.
 * @returns The updated team.
 * @throws {TeamError} If the request is invalid or fails.
 */
export async function updateTeam(subdomain: string, teamId: number, data: Partial<TeamInput>): Promise<Team> {
  const path = `/api/academies/${subdomain}/teams/${teamId}/`;
  const response = await writeTeam("PATCH", path, "Could not save that team.", data);
  return (await response.json()) as Team;
}

/**
 * Delete a team (its players fall back to no team).
 *
 * @param subdomain - The academy's subdomain.
 * @param teamId - The team's id.
 * @throws {TeamError} If the request fails.
 */
export async function deleteTeam(subdomain: string, teamId: number): Promise<void> {
  await writeTeam("DELETE", `/api/academies/${subdomain}/teams/${teamId}/`, "Could not delete that team.");
}

/**
 * Upload a team's picture, replacing the one it has.
 *
 * @param subdomain - The academy's subdomain.
 * @param teamId - The team's id.
 * @param file - The picture.
 * @throws {TeamError} If the server refuses the picture or the request fails.
 */
export async function uploadTeamImage(subdomain: string, teamId: number, file: File): Promise<void> {
  const body = new FormData();
  body.append("image", file);
  const path = `/api/academies/${subdomain}/teams/${teamId}/image/`;
  await writeTeam("POST", path, "Could not upload that picture.", body);
}

/**
 * Remove a team's picture.
 *
 * @param subdomain - The academy's subdomain.
 * @param teamId - The team's id.
 * @throws {ApiError} If the request fails.
 */
export async function removeTeamImage(subdomain: string, teamId: number): Promise<void> {
  const path = `/api/academies/${subdomain}/teams/${teamId}/image/`;
  await apiRequest("DELETE", path, { fallbackError: "Could not remove the picture." });
}
