/** Signs the current user out: tells the server, clears the local session, and goes to the login page. */

import { useCallback } from "react";
import { useNavigate } from "react-router-dom";

import { logout } from "../api/authApi";
import { useAuth } from "../state/AuthContext";
import { logger } from "../utils/logger";

/**
 * Get the sign-out action.
 *
 * The local session is cleared even when the server request fails, so the user is never stuck signed in.
 *
 * @returns A function that signs the user out and replaces the current page with the login page.
 */
export function useLogout(): () => void {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return useCallback(() => {
    logout()
      .catch((error: unknown) => {
        logger.error("Logout request failed", {
          error: error instanceof Error ? error.message : error,
        });
      })
      .finally(() => {
        signOut();
        navigate("/login", { replace: true });
      });
  }, [signOut, navigate]);
}
