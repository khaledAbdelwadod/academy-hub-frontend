/** Loads the academies the signed-in user belongs to, for the Home card on www. */

import { useCallback, useEffect, useState } from "react";

import type { MyAcademy } from "../api/membershipApi";
import { fetchMyAcademies } from "../api/membershipApi";
import { logger } from "../utils/logger";

export type MyAcademiesState =
  { status: "loading" } | { status: "error" } | { status: "ready"; academies: MyAcademy[] };

export interface MyAcademies {
  state: MyAcademiesState;
  /** Fetch the list again, keeping the academies already shown until the new ones arrive. */
  reload: () => void;
}

/**
 * Fetch the user's academies when the component using it mounts, and again on request.
 *
 * @returns The loading, error or ready state of the request, and `reload`.
 */
export function useMyAcademies(): MyAcademies {
  const [state, setState] = useState<MyAcademiesState>({ status: "loading" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchMyAcademies()
      .then((academies) => {
        if (!cancelled) setState({ status: "ready", academies });
      })
      .catch((error: unknown) => {
        logger.error("Failed to load the user's academies", {
          error: error instanceof Error ? error.message : error,
        });
        // A failed reload keeps the list on screen.
        if (!cancelled) {
          setState((current) => (current.status === "ready" ? current : { status: "error" }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [version]);

  const reload = useCallback(() => setVersion((current) => current + 1), []);

  return { state, reload };
}
