/** The team form as a page: /teams/new adds a team, /teams/:teamId/edit changes one. */

import { useEffect } from "react";
import type { ReactElement } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { PAGE_CARDS } from "../components/cards";
import { TeamForm } from "../components/teams/TeamForm";
import {
  cameFrom,
  parseTeamId,
  teamPath,
  type TeamLinkState,
} from "../components/teams/teamNavigation";
import { TeamStatus } from "../components/teams/TeamStatus";
import { useTeam } from "../hooks/useTeam";
import { getAcademySubdomain } from "../utils/subdomain";
import { useShellContext } from "./shellContext";

const PAGE_CLASS = "mx-auto flex w-full max-w-[1200px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8";

/** The page for a new team. */
function NewTeam({ subdomain }: { subdomain: string }): ReactElement {
  const navigate = useNavigate();
  const location = useLocation();
  const isFromTeams = cameFrom(location.state, "fromTeams");

  /** The new team's page takes the form's place, so Back leads to where the form was opened from. */
  function showTeam(teamId: number): void {
    const state: TeamLinkState = isFromTeams ? { fromTeams: true } : {};
    void navigate(teamPath(teamId), { replace: true, state });
  }

  function cancel(teamId: number | null): void {
    if (teamId !== null) showTeam(teamId);
    else if (isFromTeams) void navigate(-1);
    else void navigate(PAGE_CARDS.teams.path, { replace: true });
  }

  return (
    <div className={PAGE_CLASS}>
      <TeamForm subdomain={subdomain} team={null} onSaved={showTeam} onCancel={cancel} />
    </div>
  );
}

interface EditTeamProps {
  subdomain: string;
  teamId: number | null;
}

/** The page for one existing team. */
function EditTeam({ subdomain, teamId }: EditTeamProps): ReactElement {
  const { state, retry } = useTeam(subdomain, teamId);
  const navigate = useNavigate();
  const location = useLocation();
  const { setPageTitle } = useShellContext();
  const { pathname } = location;

  useEffect(() => {
    setPageTitle({ path: pathname, title: "Edit team" });
  }, [pathname, setPageTitle]);

  /** Back to the team's page, which loads the team again. */
  function leave(): void {
    if (cameFrom(location.state, "fromTeam")) void navigate(-1);
    else if (teamId !== null) void navigate(teamPath(teamId), { replace: true });
  }

  return (
    <div className={PAGE_CLASS}>
      {state.status === "ready" ? (
        <TeamForm subdomain={subdomain} team={state.team} onSaved={leave} onCancel={leave} />
      ) : (
        <TeamStatus state={state} onRetry={retry} />
      )}
    </div>
  );
}

/**
 * The Add team page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function NewTeamPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <NewTeam subdomain={subdomain} /> : null;
}

/**
 * The Edit team page for the team in the address.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function EditTeamPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  const teamId = parseTeamId(useParams().teamId);
  return subdomain ? <EditTeam key={teamId} subdomain={subdomain} teamId={teamId} /> : null;
}
