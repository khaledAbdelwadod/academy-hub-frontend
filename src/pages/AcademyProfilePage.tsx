/** An academy manager's "Academy Profile" page: pills for Info, Media, Locations and the Join form. */

import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import type { ManagerAcademyProfile } from "../api/managerAcademyApi";
import { fetchMyAcademyProfile } from "../api/managerAcademyApi";
import { AcademyInfoTab } from "../components/academy-profile/AcademyInfoTab";
import { AcademyLocationsTab } from "../components/academy-profile/AcademyLocationsTab";
import { AcademyMediaTab } from "../components/academy-profile/AcademyMediaTab";
import { JoinRequestFormTab } from "../components/academy-profile/JoinRequestFormTab";
import { pillClassName } from "../components/members/RoleFilter";
import { PAGE_CLASS } from "../components/ui/darkStyles";
import { ErrorBox, LoadingCards } from "../components/ui/DarkStatus";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";
import { getAcademySubdomain } from "../utils/subdomain";

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: ManagerAcademyProfile };

type ProfileTab = "info" | "media" | "locations" | "join-form";

const PROFILE_TABS: ReadonlyArray<{ id: ProfileTab; label: string }> = [
  { id: "info", label: "Info" },
  { id: "media", label: "Media" },
  { id: "locations", label: "Locations" },
  { id: "join-form", label: "Join form" },
];

interface TabContentProps {
  tab: ProfileTab;
  subdomain: string;
  profile: ManagerAcademyProfile;
  onProfileChange: (profile: ManagerAcademyProfile) => void;
}

/** The chosen section. */
function TabContent({ tab, subdomain, profile, onProfileChange }: TabContentProps): ReactElement {
  if (tab === "info") return <AcademyInfoTab subdomain={subdomain} profile={profile} onSaved={onProfileChange} />;
  if (tab === "media") {
    return <AcademyMediaTab subdomain={subdomain} profile={profile} onProfileChange={onProfileChange} />;
  }
  if (tab === "locations") return <AcademyLocationsTab subdomain={subdomain} profile={profile} />;
  return <JoinRequestFormTab subdomain={subdomain} />;
}

/** The page for one academy. */
function AcademyProfile({ subdomain }: { subdomain: string }): ReactElement {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [activeTab, setActiveTab] = useState<ProfileTab>("info");

  useEffect(() => {
    let isCancelled = false;
    fetchMyAcademyProfile(subdomain)
      .then((profile) => {
        if (!isCancelled) setState({ status: "ready", profile });
      })
      .catch((error: unknown) => {
        if (isCancelled) return;
        const message = toErrorMessage(error, "Could not load the academy profile.");
        logger.error("Failed to load academy profile", { error: message });
        setState({ status: "error", message });
      });
    return () => {
      isCancelled = true;
    };
  }, [subdomain, attempt]);

  function retry(): void {
    setState({ status: "loading" });
    setAttempt((count) => count + 1);
  }

  function content(): ReactElement {
    if (state.status === "loading") return <LoadingCards label="Loading academy profile…" />;
    if (state.status === "error") return <ErrorBox message={state.message} onRetry={retry} />;
    return (
      <TabContent
        tab={activeTab}
        subdomain={subdomain}
        profile={state.profile}
        onProfileChange={(profile) => setState({ status: "ready", profile })}
      />
    );
  }

  return (
    <div className={PAGE_CLASS}>
      {/* The padding and matching negative margin keep the focus ring from being cut off by the scrolling box. */}
      <div
        role="group"
        aria-label="Academy profile sections"
        className="-m-1.5 flex gap-2 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {PROFILE_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={tab.id === activeTab}
            onClick={() => setActiveTab(tab.id)}
            className={pillClassName(tab.id === activeTab)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {content()}
    </div>
  );
}

/**
 * The Academy Profile page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function AcademyProfilePage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <AcademyProfile subdomain={subdomain} /> : null;
}
