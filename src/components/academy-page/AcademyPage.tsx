/**
 * One academy as any signed-in person sees it: a card row with its news, details and join request. While it
 * loads, or when it cannot be shown, a title bar and a message take the row's place. It never shows the
 * legal document or the members.
 */

import type { ReactElement } from "react";

import { useAcademyAbout } from "../../hooks/useAcademyAbout";
import type { AcademyAboutState } from "../../hooks/useAcademyAbout";
import { mainSiteUrl } from "../../utils/subdomain";
import { PAGE_CARDS } from "../cards/cardCatalog";
import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { TitleBar } from "../ui/TitleBar";
import { AcademyRow } from "./AcademyRow";
import { LogOutLink, QUIET_LINK_CLASS } from "./LogOutLink";

const NOTICE_CLASS = `rounded-[22px] p-4 text-center text-white sm:p-5 ${DARK_GLASS_CLASS}`;

interface FallbackProps {
  status: Exclude<AcademyAboutState["status"], "ready">;
  onReload: () => void;
  onBack: (() => void) | undefined;
  isOwnAddress: boolean;
}

/** Everything shown instead of the row. On the academy's own address "All academies" and "Log out" are below. */
function Fallback({ status, onReload, onBack, isOwnAddress }: FallbackProps): ReactElement {
  return (
    <div className="flex min-h-full flex-col">
      <div className="sticky top-0 z-20">
        <TitleBar title="Academy" onBack={onBack} />
      </div>
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pb-6 pt-3 sm:px-8">
        {status === "loading" && (
          <>
            <p role="status" className="sr-only">
              Loading…
            </p>
            <div aria-hidden="true" className={`h-64 rounded-[22px] motion-safe:animate-pulse ${DARK_GLASS_CLASS}`} />
          </>
        )}
        {status === "missing" && (
          <p role="status" className={NOTICE_CLASS}>
            This academy is not available.
          </p>
        )}
        {status === "error" && (
          <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
            <p>Could not load this academy.</p>
            <SmallButton variant="dark" onClick={onReload}>
              Try again
            </SmallButton>
          </div>
        )}
        {isOwnAddress && (
          <div className="flex flex-wrap justify-center gap-x-8">
            <a href={mainSiteUrl(PAGE_CARDS.directory.path)} className={`mt-6 ${QUIET_LINK_CLASS}`}>
              All academies
            </a>
            <div className="mt-6">
              <LogOutLink />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

interface AcademyPageProps {
  subdomain: string;
  /** Leave it out where there is nowhere to go back to. */
  onBack?: (() => void) | undefined;
  /** True on the academy's own address, which then links to all academies. */
  isOwnAddress?: boolean;
}

/**
 * The academy page. Give it a `key` of the subdomain.
 *
 * @param props - The academy, the Back action, and whether this is the academy's own address.
 * @returns The page.
 */
export function AcademyPage({ subdomain, onBack, isOwnAddress = false }: AcademyPageProps): ReactElement {
  const { state, reload } = useAcademyAbout(subdomain);

  if (state.status !== "ready") {
    return <Fallback status={state.status} onReload={reload} onBack={onBack} isOwnAddress={isOwnAddress} />;
  }
  return <AcademyRow academy={state.about} onReload={reload} onBack={onBack} isOwnAddress={isOwnAddress} />;
}
