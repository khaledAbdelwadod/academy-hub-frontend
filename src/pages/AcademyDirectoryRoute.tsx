/** /academy-directory, which belongs to the main site only. */

import type { ReactElement } from "react";

import { useMainSiteOnly } from "../hooks/useMainSiteOnly";
import { AcademyDirectoryPage } from "./AcademyDirectoryPage";

/**
 * The list's route.
 *
 * @returns The page on the main site; on an academy's address the browser is sent there.
 */
export function AcademyDirectoryRoute(): ReactElement {
  const isMainSite = useMainSiteOnly();
  return isMainSite ? <AcademyDirectoryPage /> : <div className="min-h-full" />;
}
