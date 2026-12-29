/** Academy subdomains: which one (if any) the app is running on, and the address of each. */

const BASE_DOMAIN = "academy-hub.net";

/**
 * An address on the main site.
 *
 * @param path - The path, starting with "/".
 * @returns The absolute URL.
 */
export function mainSiteUrl(path: string): string {
  return `https://www.${BASE_DOMAIN}${path}`;
}

/**
 * The Home page on an academy's own address.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The absolute URL.
 */
export function academyHomeUrl(subdomain: string): string {
  return `https://${subdomain}.${BASE_DOMAIN}/myaccount/home`;
}

/**
 * Read the academy subdomain from the current hostname.
 *
 * @returns The subdomain label (e.g. "football-heros"), or null if the app is
 * running on the bare domain, "www", or any other host (e.g. local dev).
 */
export function getAcademySubdomain(): string | null {
  const host = window.location.hostname;
  if (host === BASE_DOMAIN || host === `www.${BASE_DOMAIN}`) {
    return null;
  }
  if (!host.endsWith(`.${BASE_DOMAIN}`)) {
    return null;
  }
  const label = host.slice(0, -(`.${BASE_DOMAIN}`.length));
  return label.includes(".") ? null : label;
}
