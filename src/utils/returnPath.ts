/** Where to go after signing in: back to the page a signed-out visitor asked for, if it is one of this site. */

import { HOME_PATH } from "../components/cards/cardCatalog";
import { logger } from "./logger";

const LOGIN_PATH = "/login";

/** What the sign-in page's history entry carries when a visitor was sent there from another page. */
export interface ReturnPathState {
  from: string;
}

/**
 * True for a path of this site: one leading "/", never "//" (another host), and no backslash or control
 * character, which a browser would turn into one.
 */
function isSameSitePath(path: string): boolean {
  // eslint-disable-next-line no-control-regex -- control characters are exactly what is being refused.
  if (!path.startsWith("/") || path.startsWith("//") || /[\\\u0000-\u001f]/.test(path)) return false;
  try {
    // Resolved the way the browser would, so that dot segments can't build a "//" path.
    const url = new URL(path, window.location.origin);
    return url.origin === window.location.origin && !url.pathname.startsWith("//") && url.pathname !== LOGIN_PATH;
  } catch (error) {
    // An address the browser can't read must not break the sign-in page.
    logger.warn("Refused an unreadable return path", { error: String(error) });
    return false;
  }
}

/**
 * The page to open after signing in.
 *
 * @param state - The sign-in page's history state, which is not trusted.
 * @returns The asked page if it is a path of this site, otherwise the card row.
 */
export function returnPathFrom(state: unknown): string {
  if (typeof state !== "object" || state === null || !("from" in state)) return HOME_PATH;
  const { from } = state;
  return typeof from === "string" && isSameSitePath(from) ? from : HOME_PATH;
}
