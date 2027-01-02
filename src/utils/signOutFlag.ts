/**
 * Remembers, in this tab, that somebody signed out. No return page is saved after that, so the next person to
 * sign in does not land on the previous person's page (for example after the browser's Back button).
 */

const SIGNED_OUT_KEY = "academy-hub-signed-out";

/** Record a sign-out. */
export function markSignedOut(): void {
  sessionStorage.setItem(SIGNED_OUT_KEY, "1");
}

/** Forget the sign-out: somebody is signed in again. */
export function clearSignedOut(): void {
  sessionStorage.removeItem(SIGNED_OUT_KEY);
}

/**
 * Whether somebody signed out in this tab and nobody has signed in since.
 *
 * @returns True after a sign-out.
 */
export function hasSignedOut(): boolean {
  return sessionStorage.getItem(SIGNED_OUT_KEY) !== null;
}
