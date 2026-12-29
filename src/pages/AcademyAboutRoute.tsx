/** /academy-directory/:subdomain, one academy's page on the main site. */

import type { ReactElement } from "react";
import { Navigate, useParams } from "react-router-dom";

import { AcademyPage } from "../components/academy-page";
import { PAGE_CARDS } from "../components/cards";
import { useMainSiteOnly } from "../hooks/useMainSiteOnly";
import { useShellContext } from "./shellContext";

/**
 * The academy page's route.
 *
 * @returns The page on the main site; on an academy's address the browser is sent there.
 */
export function AcademyAboutRoute(): ReactElement {
  const isMainSite = useMainSiteOnly();
  const { subdomain } = useParams();
  const { goBack } = useShellContext();

  if (!subdomain) return <Navigate to={PAGE_CARDS.directory.path} replace />;
  if (!isMainSite) return <div className="min-h-full" />;
  return <AcademyPage key={subdomain} subdomain={subdomain} onBack={goBack} />;
}
