/** Going from one of the Subscriptions pages back to the list, after saving or cancelling. */

import { SUBSCRIPTIONS_PATH } from "../components/subscriptions/subscriptionNavigation";
import { useLeavePage } from "./useLeavePage";

/**
 * Get the "back to the list" action (see `useLeavePage`).
 *
 * @returns The action. It answers whether it left: false means the page was already gone, so there is nothing
 * to tell the list.
 */
export function useLeaveToList(): () => boolean {
  return useLeavePage(SUBSCRIPTIONS_PATH);
}
