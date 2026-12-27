/** API layer for authentication endpoints. */

import { i18next } from "../i18n/config";
import type { AppLanguage } from "../i18n/languages";
import type { Gender } from "../utils/gender";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not set");
}

/** A user's own full profile - every non-secret column on the User table. */
export interface AuthUser {
  id: number;
  email: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  date_of_birth: string;
  /** Empty for accounts created before gender was collected. */
  gender: Gender | "";
  phone: string;
  avatar: string | null;
  preferred_language: AppLanguage;
  email_verified: boolean;
  phone_verified: boolean;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  created_at: string;
  last_login: string | null;
}

export class AuthError extends Error {}

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

/** Hits the CSRF bootstrap endpoint and returns the token it sets. */
async function fetchCsrfToken(): Promise<string> {
  await fetch(`${API_BASE_URL}/api/auth/csrf/`, { credentials: "include" });
  const token = readCookie("csrftoken");
  if (!token) {
    throw new AuthError(i18next.t("auth:errors.csrfUnreachable"));
  }
  return token;
}

/** Flattens a DRF error response (per-field message lists, or a "detail" string) into one string. */
async function extractErrorMessage(response: Response, fallback: string): Promise<string> {
  const body: unknown = await response.json().catch(() => null);
  if (body && typeof body === "object") {
    const messages = Object.values(body as Record<string, unknown>)
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter((value): value is string => typeof value === "string");
    if (messages.length > 0) {
      return messages.join(" ");
    }
  }
  return fallback;
}

/**
 * Sign in with email and password.
 *
 * @param email - The account's email address.
 * @param password - The account's password.
 * @returns The signed-in user's full profile.
 * @throws {AuthError} If the credentials are invalid, the request is rate-limited, or the
 *   network/backend is unreachable.
 */
export async function login(email: string, password: string): Promise<AuthUser> {
  const csrfToken = await fetchCsrfToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/login/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify({ email, password }),
  });

  if (response.status === 429) {
    throw new AuthError(i18next.t("auth:errors.tooManyAttempts"));
  }
  if (!response.ok) {
    throw new AuthError(i18next.t("auth:errors.invalidCredentials"));
  }

  return (await response.json()) as AuthUser;
}

export interface RegisterPayload {
  email: string;
  password: string;
  password_confirm: string;
  first_name: string;
  middle_name: string;
  last_name: string;
  phone: string;
  date_of_birth: string;
  gender: Gender;
}

/**
 * Create a new, inactive account and email it a 6-digit verification code.
 *
 * @param payload - The new account's fields.
 * @returns The email address the code was sent to.
 * @throws {AuthError} If the input is invalid (e.g. email already registered) or the
 *   request is rate-limited/unreachable.
 */
export async function register(payload: RegisterPayload): Promise<{ email: string }> {
  const csrfToken = await fetchCsrfToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/register/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify(payload),
  });

  if (response.status === 429) {
    throw new AuthError(i18next.t("auth:errors.tooManyAttempts"));
  }
  if (!response.ok) {
    throw new AuthError(await extractErrorMessage(response, i18next.t("auth:errors.registrationFailed")));
  }
  return (await response.json()) as { email: string };
}

/**
 * Verify a registration code; on success the account is activated and signed in.
 *
 * @param email - The email address the code was sent to.
 * @param code - The 6-digit code from that email.
 * @returns The now-active, signed-in user's profile.
 * @throws {AuthError} If the code is wrong/expired, or the request is rate-limited.
 */
export async function verifyRegistration(email: string, code: string): Promise<AuthUser> {
  const csrfToken = await fetchCsrfToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/register/verify/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify({ email, code }),
  });

  if (response.status === 429) {
    throw new AuthError(i18next.t("auth:errors.tooManyAttempts"));
  }
  if (!response.ok) {
    throw new AuthError(await extractErrorMessage(response, i18next.t("auth:errors.invalidOrExpiredCode")));
  }
  return (await response.json()) as AuthUser;
}

/**
 * Request a fresh registration verification code.
 *
 * @param email - The email address to resend a code to.
 * @throws {AuthError} If the request is rate-limited/unreachable.
 */
export async function resendRegistrationCode(email: string): Promise<void> {
  const csrfToken = await fetchCsrfToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/register/resend/`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-CSRFToken": csrfToken },
    body: JSON.stringify({ email }),
  });

  if (response.status === 429) {
    throw new AuthError(i18next.t("auth:errors.tooManyAttempts"));
  }
  if (!response.ok) {
    throw new AuthError(i18next.t("auth:errors.resendFailed"));
  }
}

/**
 * Fetch the signed-in user's own full profile.
 *
 * @returns The current user's profile fields.
 * @throws {AuthError} If there's no active session or the request fails.
 */
export async function fetchProfile(): Promise<AuthUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/me/`, { credentials: "include" });
  if (!response.ok) {
    throw new AuthError("Could not load your profile.");
  }
  return (await response.json()) as AuthUser;
}

export interface ProfileUpdate {
  first_name: string;
  middle_name: string;
  last_name: string;
  phone: string;
  date_of_birth: string;
  gender: Gender;
  preferred_language: AppLanguage;
}

/**
 * Update the signed-in user's editable profile fields.
 *
 * @param updates - Any subset of the editable profile fields.
 * @returns The updated profile.
 * @throws {AuthError} If the request is invalid or fails.
 */
export async function updateProfile(updates: Partial<ProfileUpdate>): Promise<AuthUser> {
  const csrfToken = await fetchCsrfToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/me/`, {
    method: "PATCH",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify(updates),
  });

  if (!response.ok) {
    throw new AuthError("Could not save your changes.");
  }

  return (await response.json()) as AuthUser;
}

/**
 * End the current session.
 *
 * @throws {AuthError} If the request fails.
 */
export async function logout(): Promise<void> {
  const csrfToken = await fetchCsrfToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/logout/`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": csrfToken },
  });

  if (!response.ok) {
    throw new AuthError("Could not sign out. Try again.");
  }
}

/**
 * Change the signed-in user's password. The session stays valid afterward.
 *
 * @param currentPassword - The account's existing password, for re-verification.
 * @param newPassword - The new password to set.
 * @throws {AuthError} If the current password is wrong, the new one is too weak, or the
 *   request is rate-limited.
 */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  const csrfToken = await fetchCsrfToken();

  const response = await fetch(`${API_BASE_URL}/api/auth/change-password/`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      "X-CSRFToken": csrfToken,
    },
    body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
  });

  if (response.status === 429) {
    throw new AuthError("Too many attempts. Try again in a minute.");
  }
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    const detail =
      body && typeof body === "object" && "detail" in body ? (body as { detail: unknown }).detail : null;
    const message = Array.isArray(detail) ? detail.join(" ") : typeof detail === "string" ? detail : null;
    throw new AuthError(message ?? "Could not change your password.");
  }
}

/**
 * Upload a new avatar image for the signed-in user.
 *
 * @param file - The image file to upload (max 5MB).
 * @returns The updated profile.
 * @throws {AuthError} If the file is invalid or too large (with the server's reason), or the request fails.
 */
export async function uploadAvatar(file: File): Promise<AuthUser> {
  const csrfToken = await fetchCsrfToken();

  const formData = new FormData();
  formData.append("avatar", file);

  const response = await fetch(`${API_BASE_URL}/api/auth/me/avatar/`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRFToken": csrfToken },
    body: formData,
  });

  if (!response.ok) {
    if (response.status === 400) {
      throw new AuthError(
        await extractErrorMessage(response, "Could not upload that image. Make sure it's a valid image under 5MB."),
      );
    }
    throw new AuthError("Upload failed due to a server issue. Try again shortly.");
  }

  return (await response.json()) as AuthUser;
}
