/**
 * One academy as any signed-in person sees it: video, logo and name, what they can do, the info window and
 * the public news. It never shows the legal document or the members.
 */

import { useState } from "react";
import type { ReactElement } from "react";

import type { AcademyAbout } from "../../api/directoryApi";
import { useAcademyAbout } from "../../hooks/useAcademyAbout";
import { mainSiteUrl } from "../../utils/subdomain";
import { PAGE_CARDS } from "../cards/cardCatalog";
import { AcademyLogo } from "../directory";
import { VisitorPosts } from "../home/VisitorPosts";
import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { TitleBar } from "../ui/TitleBar";
import { AcademyActionBox } from "./AcademyActionBox";
import { AcademyInfoWindow } from "./AcademyInfoWindow";
import { AcademyVideo } from "./AcademyVideo";
import { BOX_CLASS } from "./actionStyles";
import { LogOutLink, QUIET_LINK_CLASS } from "./LogOutLink";

const COLUMN_CLASS = "flex min-w-0 flex-col gap-4";

/** Grey boxes where the video, info and news will be. */
function Placeholders(): ReactElement {
  const blockClass = `rounded-[22px] motion-safe:animate-pulse ${DARK_GLASS_CLASS}`;
  return (
    <>
      <p role="status" className="sr-only">
        Loading…
      </p>
      <div aria-hidden="true" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className={COLUMN_CLASS}>
          <div className={`aspect-video ${blockClass}`} />
          <div className={`h-32 ${blockClass}`} />
        </div>
        <div className={`h-40 ${blockClass}`} />
      </div>
    </>
  );
}

/** On a laptop the news is beside the rest; a member has no news here. */
function Academy({ academy, onReload }: { academy: AcademyAbout; onReload: () => void }): ReactElement {
  // Set on Accept, without fetching again, so that the "You joined" line stays. The server refuses the
  // visitor feed to members.
  const [hasJoined, setHasJoined] = useState(false);
  const hasNews = academy.viewer.status !== "member" && !hasJoined;
  const layoutClass = hasNews ? "grid grid-cols-1 items-start gap-4 lg:grid-cols-2" : "mx-auto w-full max-w-2xl";

  return (
    <div className={layoutClass}>
      <div className={COLUMN_CLASS}>
        {academy.login_background_video && <AcademyVideo src={academy.login_background_video} />}
        <div className={`flex items-center gap-3 ${BOX_CLASS}`}>
          <AcademyLogo name={academy.name} logo={academy.logo} />
          <p className="min-w-0 text-lg font-bold [overflow-wrap:anywhere]">
            <bdi>{academy.name}</bdi>
          </p>
        </div>
        <AcademyActionBox academy={academy} onReload={onReload} onJoined={() => setHasJoined(true)} />
        <AcademyInfoWindow academy={academy} />
      </div>
      {hasNews && <VisitorPosts subdomain={academy.subdomain} className="min-w-0" />}
    </div>
  );
}

interface AcademyPageProps {
  subdomain: string;
  /** Leave it out where there is nowhere to go back to. */
  onBack?: (() => void) | undefined;
  /** True on the academy's own address: "All academies" and "Log out" are then at the bottom. */
  isOwnAddress?: boolean;
}

/**
 * The academy page, with its own title bar named after the academy. Give it a `key` of the subdomain.
 *
 * @param props - The academy, the Back action, and whether this is the academy's own address.
 * @returns The page.
 */
export function AcademyPage({ subdomain, onBack, isOwnAddress = false }: AcademyPageProps): ReactElement {
  const { state, reload } = useAcademyAbout(subdomain);

  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-20">
        <TitleBar title={state.status === "ready" ? state.about.name : "Academy"} onBack={onBack} />
      </div>
      <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-3 sm:px-8">
        {state.status === "loading" && <Placeholders />}
        {state.status === "missing" && (
          <p role="status" className={`text-center ${BOX_CLASS}`}>
            This academy is not available.
          </p>
        )}
        {state.status === "error" && (
          <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
            <p>Could not load this academy.</p>
            <SmallButton variant="dark" onClick={reload}>
              Try again
            </SmallButton>
          </div>
        )}
        {state.status === "ready" && <Academy academy={state.about} onReload={reload} />}
        {isOwnAddress && (
          <div className="flex flex-wrap justify-center gap-x-8">
            <a href={mainSiteUrl(PAGE_CARDS.directory.path)} className={QUIET_LINK_CLASS}>
              All academies
            </a>
            <LogOutLink />
          </div>
        )}
      </div>
    </div>
  );
}
