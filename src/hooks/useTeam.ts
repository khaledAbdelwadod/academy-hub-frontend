/** One team for its page: loading, not found, error or the team, loaded again after a change. */

import { useCallback, useEffect, useState } from "react";

import { ApiError } from "../api/apiClient";
import { getTeam } from "../api/teamApi";
import type { TeamDetail } from "../api/teamApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export type TeamState =
  | { status: "loading" }
  | { status: "not-found" }
  | { status: "error"; message: string }
  /** `version` is the load this team answers. */
  | { status: "ready"; team: TeamDetail; version: number };

interface UseTeam {
  state: TeamState;
  /** True while the shown team is older than the last `reload`. */
  isReloading: boolean;
  /** Fetch the team again, keeping it on screen meanwhile. */
  reload: () => void;
  /** Start over after an error. */
  retry: () => void;
}

/**
 * Keep one team of the academy.
 *
 * @param subdomain - The academy's subdomain.
 * @param teamId - The team's id, or null when the address holds no valid one.
 * @returns The state and the actions to reload and retry.
 */
export function useTeam(subdomain: string, teamId: number | null): UseTeam {
  const [state, setState] = useState<TeamState>(
    teamId === null ? { status: "not-found" } : { status: "loading" },
  );
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (teamId === null) return undefined;
    const controller = new AbortController();

    getTeam(subdomain, teamId, controller.signal)
      .then((team) => setState({ status: "ready", team, version }))
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 404) {
          setState({ status: "not-found" });
          return;
        }
        const message = toErrorMessage(error, "Could not load that team.");
        logger.error("Failed to load team", { subdomain, teamId, error: message });
        setState({ status: "error", message });
      });
    return () => controller.abort();
  }, [subdomain, teamId, version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);
  const retry = useCallback(() => {
    setState({ status: "loading" });
    setVersion((current) => current + 1);
  }, []);

  const isReloading = state.status === "ready" && state.version !== version;

  return { state, isReloading, reload, retry };
}
