/** One academy in the list: logo and name, its video, then its description. The whole card is one link. */

import { useId } from "react";
import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import type { DirectoryAcademy } from "../../api/directoryApi";
import { academyHomeUrl } from "../../utils/subdomain";
import { academyPagePath } from "../cards/cardCatalog";
import { DARK_FOCUS_RING_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";
import { AcademyLogo } from "./AcademyLogo";
import { DirectoryVideo } from "./DirectoryVideo";

const CARD_CLASS = `flex w-full min-w-0 flex-col gap-3 transition-colors hover:border-white/40 ${DARK_PANEL_CLASS} ${DARK_FOCUS_RING_CLASS}`;

interface DirectoryCardProps {
  academy: DirectoryAcademy;
  /** True for one of the user's own academies: the card then opens it as a member. */
  isOwn: boolean;
}

/**
 * The card.
 *
 * @param props - The academy and whether the user belongs to it.
 * @returns The list item.
 */
export function DirectoryCard({ academy, isOwn }: DirectoryCardProps): ReactElement {
  const nameId = useId();
  const content = (
    <>
      <span className="flex items-center gap-3">
        <AcademyLogo name={academy.name} logo={academy.logo} />
        <span id={nameId} className="min-w-0 text-lg font-bold [overflow-wrap:anywhere]">
          <bdi>{academy.name}</bdi>
        </span>
      </span>
      {academy.login_background_video && <DirectoryVideo src={academy.login_background_video} />}
      {academy.description && (
        <span dir="auto" className="user-text whitespace-pre-line text-[15px] text-white/80 [overflow-wrap:anywhere]">
          {academy.description}
        </span>
      )}
    </>
  );

  return (
    <li className="flex min-w-0">
      {isOwn ? (
        // Another address, so a full page load.
        <a href={academyHomeUrl(academy.subdomain)} aria-labelledby={nameId} className={CARD_CLASS}>
          {content}
        </a>
      ) : (
        <Link to={academyPagePath(academy.subdomain)} aria-labelledby={nameId} className={CARD_CLASS}>
          {content}
        </Link>
      )}
    </li>
  );
}
