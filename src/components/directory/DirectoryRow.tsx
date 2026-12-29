/** One academy in the list: its logo and name, leading to its page. */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import type { DirectoryAcademy } from "../../api/directoryApi";
import { academyPagePath } from "../cards/cardCatalog";
import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { AcademyLogo } from "./AcademyLogo";

/**
 * The row.
 *
 * @param props - The academy.
 * @returns The list item.
 */
export function DirectoryRow({ academy }: { academy: DirectoryAcademy }): ReactElement {
  return (
    <li className="flex min-w-0">
      <Link
        to={academyPagePath(academy.subdomain)}
        className={`flex w-full min-w-0 items-center gap-3 rounded-2xl p-3 text-white transition-colors hover:border-white/40 ${DARK_GLASS_CLASS} ${DARK_FOCUS_RING_CLASS}`}
      >
        <AcademyLogo name={academy.name} logo={academy.logo} />
        <span className="min-w-0 font-bold [overflow-wrap:anywhere]">
          <bdi>{academy.name}</bdi>
        </span>
      </Link>
    </li>
  );
}
