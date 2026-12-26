/** Loads the signed-in user's own profile for the panels of the Account window. */

import { useEffect, useState } from "react";

import type { AuthUser } from "../api/authApi";
import { fetchProfile } from "../api/authApi";
import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export type OwnProfileState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; profile: AuthUser };

export interface OwnProfile {
  state: OwnProfileState;
  /** Replace the loaded profile, e.g. with what the server returned after a save. */
  setProfile: (profile: AuthUser) => void;
}

/**
 * Fetch the profile once, when the Account window is created.
 *
 * @returns The load state, and a way to replace the profile after a save.
 */
export function useOwnProfile(): OwnProfile {
  const [state, setState] = useState<OwnProfileState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;

    fetchProfile()
      .then((profile) => {
        if (!cancelled) {
          setState({ status: "ready", profile });
        }
      })
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not load your profile.");
        logger.error("Failed to load profile", { error: message });
        if (!cancelled) {
          setState({ status: "error", message });
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { state, setProfile: (profile) => setState({ status: "ready", profile }) };
}
