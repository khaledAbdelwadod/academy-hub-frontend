/** Going from one of the Subscriptions pages back to the list, after saving or cancelling. */

import { useCallback, useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { cameFromList, SUBSCRIPTIONS_PATH } from "../components/subscriptions/subscriptionNavigation";

/**
 * Get the "back to the list" action. It does nothing once the page is gone, so a save that answers after the
 * user has already gone back does not step back a second time.
 *
 * @returns The action.
 */
export function useLeaveToList(): () => void {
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
    if (!isMounted.current) return;
    if (cameFromList(state)) void navigate(-1);
    else void navigate(SUBSCRIPTIONS_PATH, { replace: true });
  }, [navigate, state]);
}
