/** For screens that exist only on the main site: an academy's address hands them over to it. */

import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import { getAcademySubdomain, mainSiteUrl } from "../utils/subdomain";

/**
 * On an academy's address, send the browser to the same path on the main site.
 *
 * @returns True on the main site.
 */
export function useMainSiteOnly(): boolean {
  const { pathname } = useLocation();
  const isMainSite = getAcademySubdomain() === null;

  useEffect(() => {
    if (!isMainSite) window.location.replace(mainSiteUrl(pathname));
  }, [isMainSite, pathname]);

  return isMainSite;
}
