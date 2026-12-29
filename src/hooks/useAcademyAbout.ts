/** Loads one academy's page data. */

import { useCallback, useEffect, useState } from "react";

import { ApiError } from "../api/apiClient";
import { fetchAcademyAbout } from "../api/directoryApi";
import type { AcademyAbout } from "../api/directoryApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

const NOT_FOUND = 404;

export type AcademyAboutState =
  | { status: "loading" }
  /** Unknown or inactive. */
  | { status: "missing" }
  | { status: "error" }
  | { status: "ready"; about: AcademyAbout };

export interface AcademyAboutResult {
  state: AcademyAboutState;
  /** Fetch again, keeping the academy on screen meanwhile. */
  reload: () => void;
}

/**
 * Fetch an academy's page. Give the component using it a `key` of the subdomain, so that another academy
 * starts from loading.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The state and `reload`.
 */
export function useAcademyAbout(subdomain: string): AcademyAboutResult {
  const [state, setState] = useState<AcademyAboutState>({ status: "loading" });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load(): Promise<void> {
      try {
        const about = await fetchAcademyAbout(subdomain, controller.signal);
        setState({ status: "ready", about });
      } catch (error) {
        if (controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === NOT_FOUND) {
          setState({ status: "missing" });
          return;
        }
        logger.error("Failed to load an academy's page", {
          subdomain,
          error: toErrorMessage(error, "unknown"),
        });
        // A failed reload keeps the academy on screen.
        setState((current) => (current.status === "ready" ? current : { status: "error" }));
      }
    }

    void load();
    return () => controller.abort();
  }, [subdomain, version]);

  const reload = useCallback(() => {
    setState((current) => (current.status === "error" ? { status: "loading" } : current));
    setVersion((current) => current + 1);
  }, []);

  return { state, reload };
}
