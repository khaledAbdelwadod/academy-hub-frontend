/** The three windows of a non-member's academy page: News, Academy info and Join request. */

import type { ReactElement, ReactNode } from "react";

import type { AcademyAbout } from "../../api/directoryApi";
import { mainSiteUrl } from "../../utils/subdomain";
import { PAGE_CARDS } from "../cards/cardCatalog";
import { CardScrollRegion } from "../cards/CardScrollRegion";
import { CARD_SURFACE_CLASS } from "../cards/cardStyles";
import { VisitorPosts } from "../home/VisitorPosts";
import { AcademyActionBox } from "./AcademyActionBox";
import { AcademyInfoWindow } from "./AcademyInfoWindow";
import { BOX_CLASS } from "./actionStyles";
import { QUIET_LINK_CLASS } from "./LogOutLink";

/** A card whose content scrolls up and down inside it. */
function CardWindow({ label, children }: { label: string; children: ReactNode }): ReactElement {
  return (
    <section aria-label={label} className={CARD_SURFACE_CLASS}>
      <CardScrollRegion label={label}>{children}</CardScrollRegion>
    </section>
  );
}

/**
 * The academy's public news. A member gets none here: the server refuses them the visitors' feed.
 *
 * @param props - The academy and whether the person is its member.
 * @returns The window.
 */
export function NewsWindow({ academy, isMember }: { academy: AcademyAbout; isMember: boolean }): ReactElement {
  return (
    <CardWindow label={`${academy.name} News`}>
      {isMember ? (
        <p className={`text-center [overflow-wrap:anywhere] ${BOX_CLASS}`}>
          You&apos;re a member. Open <bdi>{academy.name}</bdi> to see its news.
        </p>
      ) : (
        <VisitorPosts subdomain={academy.subdomain} className="shrink-0" />
      )}
    </CardWindow>
  );
}

/**
 * The academy's video and details.
 *
 * @param props - The academy, and whether this is its own address: "All academies" is then at the bottom.
 * @returns The window.
 */
export function InfoWindow({ academy, isOwnAddress }: { academy: AcademyAbout; isOwnAddress: boolean }): ReactElement {
  return (
    <CardWindow label="Academy info">
      <div className="mx-auto flex w-full max-w-3xl shrink-0 flex-col gap-4">
        <AcademyInfoWindow academy={academy} />
        {isOwnAddress && (
          <a href={mainSiteUrl(PAGE_CARDS.directory.path)} className={`self-center py-2 ${QUIET_LINK_CLASS}`}>
            All academies
          </a>
        )}
      </div>
    </CardWindow>
  );
}

interface JoinWindowProps {
  academy: AcademyAbout;
  onReload: () => void;
  onJoined: () => void;
}

/**
 * What the person can do about joining.
 *
 * @param props - The academy, how to reload it, and what to do on joining.
 * @returns The window.
 */
export function JoinWindow(props: JoinWindowProps): ReactElement {
  return (
    <CardWindow label="Join request">
      <div className="mx-auto flex w-full max-w-2xl shrink-0 flex-col gap-4">
        <AcademyActionBox {...props} />
      </div>
    </CardWindow>
  );
}
