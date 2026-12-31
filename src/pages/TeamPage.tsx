/** One team's page: Edit and Delete, the coach's card and one card per player. The title bar names the team. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { deleteTeam } from "../api/teamApi";
import type { TeamDetail } from "../api/teamApi";
import { PAGE_CARDS } from "../components/cards";
import {
  cameFrom,
  editTeamPath,
  parseTeamId,
  type TeamLinkState,
} from "../components/teams/teamNavigation";
import { TeamRoster } from "../components/teams/TeamRoster";
import { TeamStatus } from "../components/teams/TeamStatus";
import { DARK_ERROR_CLASS, DARK_FOCUS_RING_CLASS } from "../components/ui/darkGlass";
import { useTeam } from "../hooks/useTeam";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";
import { getAcademySubdomain } from "../utils/subdomain";
import { useShellContext } from "./shellContext";

const ACTION_CLASS = `h-11 rounded-full border px-6 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`;

/** Delete the team after the user confirms, then go back to the Teams list. */
function useDeleteTeam(subdomain: string): {
  isDeleting: boolean;
  deleteError: string | null;
  remove: (team: TeamDetail) => void;
} {
  const navigate = useNavigate();
  const location = useLocation();
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const isOnScreen = useRef(false);

  useEffect(() => {
    isOnScreen.current = true;
    return () => {
      isOnScreen.current = false;
    };
  }, []);

  function remove(team: TeamDetail): void {
    if (!window.confirm(`Delete "${team.name}"? Its players will no longer be on a team.`)) return;

    setIsDeleting(true);
    setDeleteError(null);
    deleteTeam(subdomain, team.id)
      .then(() => {
        // Someone who left the page while the request ran stays where they went.
        if (!isOnScreen.current) return;
        // Either way the deleted team's page leaves the history, so Back never returns to it.
        if (cameFrom(location.state, "fromTeams")) void navigate(-1);
        else void navigate(PAGE_CARDS.teams.path, { replace: true });
      })
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not delete that team.");
        logger.error("Failed to delete team", { teamId: team.id, error: message });
        setDeleteError(message);
        setIsDeleting(false);
      });
  }

  return { isDeleting, deleteError, remove };
}

/** The page for one team of one academy. */
function Team({ subdomain, teamId }: { subdomain: string; teamId: number | null }): ReactElement {
  const { state, retry } = useTeam(subdomain, teamId);
  const { isDeleting, deleteError, remove } = useDeleteTeam(subdomain);
  const navigate = useNavigate();
  const { setPageTitle } = useShellContext();
  const { pathname } = useLocation();
  const team = state.status === "ready" ? state.team : null;
  const name = team?.name;

  useEffect(() => {
    if (name) setPageTitle({ path: pathname, title: name });
  }, [name, pathname, setPageTitle]);

  function edit(id: number): void {
    const linkState: TeamLinkState = { fromTeam: true };
    void navigate(editTeamPath(id), { state: linkState });
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      {state.status !== "ready" && <TeamStatus state={state} onRetry={retry} />}
      {team && (
        <>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => edit(team.id)}
              className={`${ACTION_CLASS} border-mint bg-mint text-white enabled:hover:bg-mint/85`}
            >
              Edit
            </button>
            <button
              type="button"
              disabled={isDeleting}
              onClick={() => remove(team)}
              className={`${ACTION_CLASS} border-red-300/70 bg-neutral-950/75 text-red-200 enabled:hover:bg-red-950`}
            >
              Delete
            </button>
          </div>
          {deleteError && (
            <p role="alert" className={DARK_ERROR_CLASS}>
              {deleteError}
            </p>
          )}
          <TeamRoster team={team} />
        </>
      )}
    </div>
  );
}

/**
 * The page of the team in the address, at the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function TeamPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  const teamId = parseTeamId(useParams().teamId);
  // The key starts the page over when the address changes to another team.
  return subdomain ? <Team key={teamId} subdomain={subdomain} teamId={teamId} /> : null;
}
