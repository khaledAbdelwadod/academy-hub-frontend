/** Going from a form or detail page back to where it was opened from, after saving, cancelling or deleting. */

import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { cameFromList } from "../utils/linkState";

/**
 * Get the "leave this page" action. It does nothing once the page is gone, so a save that answers after the
 * user has already gone back does not step back a second time.
 *
 * @param fallbackPath - Where to go when the page was not opened from another one (a typed address, say).
 * @param fallbackState - Navigation state for that address.
 * @returns The action. It answers whether it left: false means the page was already gone.
 */
export function useLeavePage(fallbackPath: string, fallbackState?: unknown): () => boolean {
  const navigate = useNavigate();
  const { state } = useLocation();
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  return useCallback(() => {
    if (!isMounted.current) return false;
    if (cameFromList(state)) void navigate(-1);
    else void navigate(fallbackPath, { replace: true, state: fallbackState });
    return true;
  }, [navigate, state, fallbackPath, fallbackState]);
}
