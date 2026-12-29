/**
 * /academy-directory, which has no page of its own: the list of academies is a window of the card row on the
 * main site. Having been here, the row opens on that window.
 */

import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";

import { HOME_PATH } from "../components/cards";
import { useMainSiteOnly } from "../hooks/useMainSiteOnly";

/**
 * The address's route.
 *
 * @returns A redirect to the card row on the main site; on an academy's address the browser is sent there.
 */
export function AcademyDirectoryRoute(): ReactElement {
  const isMainSite = useMainSiteOnly();
  return isMainSite ? <Navigate to={HOME_PATH} replace /> : <div className="min-h-full" />;
}
