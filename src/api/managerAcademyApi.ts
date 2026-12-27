/** API layer for an academy manager viewing/editing their own academy's profile. */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not set");
}

/** An academy's full details, as seen by its own manager. */
export interface ManagerAcademyProfile {
  id: number;
  name: string;
  subdomain: string;
  address: string;
  google_maps_url: string;
  description: string;
  contact_email: string;
  contact_phone: string;
  logo: string | null;
  legal_document: string | null;
  login_background_video: string | null;
  is_active: boolean;
  created_at: string;
}

export type ManagerAcademyUpdate = Partial<
  Pick<ManagerAcademyProfile, "contact_email" | "contact_phone" | "address" | "google_maps_url" | "description">
>;

export class ManagerAcademyError extends Error {}

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

async function fetchCsrfToken(): Promise<string> {
  await fetch(`${API_BASE_URL}/api/auth/csrf/`, { credentials: "include" });
  const token = readCookie("csrftoken");
  if (!token) {
    throw new ManagerAcademyError("Could not reach Academy Hub. Check your connection and try again.");
  }
  return token;
}

/**
 * Fetch the current academy's full profile (manager-only).
 *
 * @param subdomain - The academy's subdomain.
 * @returns The academy's details.
 * @throws {ManagerAcademyError} If the request fails (including not being that academy's manager).
 */
export async function fetchMyAcademyProfile(subdomain: string): Promise<ManagerAcademyProfile> {
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/profile/`, {
    credentials: "include",
  });
  if (!response.ok) {
    throw new ManagerAcademyError("Could not load the academy profile.");
  }
  return (await response.json()) as ManagerAcademyProfile;
}

/**
 * Update the current academy's contact/description fields (manager-only).
 *
 * @param subdomain - The academy's subdomain.
 * @param data - Any subset of the editable fields.
 * @returns The updated academy profile.
 * @throws {ManagerAcademyError} If the request is invalid or fails.
 */
export async function updateMyAcademyProfile(
  subdomain: string,
  data: ManagerAcademyUpdate,
): Promise<ManagerAcademyProfile> {
  const csrfToken = await fetchCsrfToken();
  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/profile/`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify(data),
  });
  if (!response.ok) {
    throw new ManagerAcademyError("Could not save the academy profile.");
  }
  return (await response.json()) as ManagerAcademyProfile;
}

/** The first message the server gave for one form field, or null when the body has none. */
async function readFieldMessage(response: Response, fieldName: string): Promise<string | null> {
  const body: unknown = await response.json().catch(() => null);
  if (!body || typeof body !== "object") return null;
  const value: unknown = Object.entries(body).find(([key]) => key === fieldName)?.[1];
  return Array.isArray(value) && typeof value[0] === "string" ? value[0] : null;
}

async function uploadAcademyFile(
  subdomain: string,
  path: string,
  fieldName: string,
  file: File,
): Promise<ManagerAcademyProfile> {
  const csrfToken = await fetchCsrfToken();
  const formData = new FormData();
  formData.append(fieldName, file);

  const response = await fetch(`${API_BASE_URL}/api/academies/${subdomain}/${path}/`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": csrfToken },
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 400) {
      // A refused logo comes back as {"logo": ["why"]}; show that reason.
      const reason = fieldName === "logo" ? await readFieldMessage(response, fieldName) : null;
      throw new ManagerAcademyError(reason ?? "Could not upload that file. Check its type and size.");
    }
    throw new ManagerAcademyError("Upload failed due to a server issue. Try again shortly.");
  }
  return (await response.json()) as ManagerAcademyProfile;
}

/**
 * Upload or replace the academy's logo.
 *
 * @param subdomain - The academy's subdomain.
 * @param file - The image file (max 5MB).
 */
export function uploadMyAcademyLogo(subdomain: string, file: File): Promise<ManagerAcademyProfile> {
  return uploadAcademyFile(subdomain, "logo", "logo", file);
}

/**
 * Upload or replace the academy's legal/registration document.
 *
 * @param subdomain - The academy's subdomain.
 * @param file - A PDF or image file (max 10MB).
 */
export function uploadMyAcademyLegalDocument(subdomain: string, file: File): Promise<ManagerAcademyProfile> {
  return uploadAcademyFile(subdomain, "legal-document", "legal_document", file);
}

/**
 * Upload or replace the academy's login-page background video.
 *
 * @param subdomain - The academy's subdomain.
 * @param file - An mp4/webm/mov file (max 100MB).
 */
export function uploadMyAcademyLoginVideo(subdomain: string, file: File): Promise<ManagerAcademyProfile> {
  return uploadAcademyFile(subdomain, "login-video", "login_background_video", file);
}
