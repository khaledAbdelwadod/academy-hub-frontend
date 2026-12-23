/** Loads the academies the signed-in user belongs to, for the Home card on www. */

import { useEffect, useState } from "react";

import type { MyAcademy } from "../api/membershipApi";
import { fetchMyAcademies } from "../api/membershipApi";
import { logger } from "../utils/logger";

export type MyAcademiesState =
  { status: "loading" } | { status: "error" } | { status: "ready"; academies: MyAcademy[] };

/**
 * Fetch the user's academies once, when the component using it mounts.
 *
 * @returns The loading, error or ready state of the request.
 */
export function useMyAcademies(): MyAcademiesState {
  const [state, setState] = useState<MyAcademiesState>({ status: "loading" });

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
        if (!cancelled) setState({ status: "error" });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
