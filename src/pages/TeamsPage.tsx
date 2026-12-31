/** An academy manager/admin's Teams page: search, "+ Add Team", then one card per team. */

import { useState } from "react";
import type { ReactElement, ReactNode } from "react";
import { useNavigate } from "react-router-dom";

import { CardList, EAGER_CARD_COUNT, SearchBox } from "../components/members";
import { TeamCard } from "../components/teams/TeamCard";
import { NEW_TEAM_PATH, type TeamLinkState } from "../components/teams/teamNavigation";
import { DARK_FOCUS_RING_CLASS } from "../components/ui/darkGlass";
import { LineIcon } from "../components/ui/LineIcon";
import { useTeamList } from "../hooks/useTeamList";
import { getAcademySubdomain } from "../utils/subdomain";

/** Why there are no cards: nothing matches the search, or there is no team yet. */
function emptyMessage(q: string): ReactNode {
  return q ? (
    <>
      No teams match “<bdi>{q}</bdi>”.
    </>
  ) : (
    "No teams yet"
  );
}

/** The page for one academy. */
function Teams({ subdomain }: { subdomain: string }): ReactElement {
  const [term, setTerm] = useState("");
  const { state, isUpdating, loadMore, retry } = useTeamList(subdomain, term);
  const navigate = useNavigate();

  function addTeam(): void {
    const linkState: TeamLinkState = { fromTeams: true };
    void navigate(NEW_TEAM_PATH, { state: linkState });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      <div className="flex gap-2">
        <SearchBox id="team-search" label="Search teams" term={term} onTermChange={setTerm} />
        <button
          type="button"
          onClick={addTeam}
          className={`flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-mint pe-5 ps-4 text-base font-bold text-white hover:bg-mint/85 ${DARK_FOCUS_RING_CLASS}`}
        >
          <LineIcon className="size-5">
            <path d="M12 5v14M5 12h14" />
          </LineIcon>
          Add Team
        </button>
      </div>

      <CardList
        state={state}
        isUpdating={isUpdating}
        noun="teams"
        label="Teams"
        renderEmpty={emptyMessage}
        renderItem={(team, index) => (
          <TeamCard key={team.id} team={team} isEager={index < EAGER_CARD_COUNT} />
        )}
        onLoadMore={loadMore}
        onRetry={retry}
      />
    </div>
  );
}

/**
 * The Teams page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function TeamsPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <Teams subdomain={subdomain} /> : null;
}
