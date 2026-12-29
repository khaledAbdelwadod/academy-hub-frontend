/** Going from a page back to the card row: the back arrow, and the Esc key. */

import { useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import { HOME_PATH } from "../components/cards";
import { isAccountSettingsOpen } from "../components/profile/useAccountSettingsView";
import { hasOpenDialog, isTextEntryTarget } from "../utils/keyboardGuards";
import { logger } from "../utils/logger";
import { useEscapeKey } from "./useEscapeKey";

/** React Router's key for the first history entry of a visit: nothing earlier to go back to. */
const FIRST_ENTRY_KEY = "default";

/**
 * Get the "back to the cards" action, and make Esc do the same while on a page.
 *
 * Opening a page from the row adds a history entry, so "back" simply steps back in history, which is
 * what the browser's own Back button does too. When the page was opened directly (a bookmark, a
 * typed address) there is no entry to step back to, so the row replaces the page instead.
 *
 * Esc is left alone while the user types, has a window open, or a layer above the page (the bell
 * list) already handled the key.
 *
 * @param isOnPage - True on a page, false on the card row (where there is nothing to go back from).
 * @returns The function that returns to the card row.
 */
export function useBackToCards(isOnPage: boolean): () => void {
  const navigate = useNavigate();
  const location = useLocation();

  const goBack = useCallback(() => {
    if (location.key === FIRST_ENTRY_KEY) {
      logger.debug("Back to the cards: page was opened directly, replacing it with the row", {
        path: location.pathname,
      });
      navigate(HOME_PATH, { replace: true });
    } else {
      navigate(-1);
    }
  }, [location.key, location.pathname, navigate]);

  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      // The Account window's settings (on the academy page) handle their own Esc.
      if (isTextEntryTarget(event.target) || hasOpenDialog() || isAccountSettingsOpen()) return;
      event.preventDefault();
      goBack();
    },
    [goBack],
  );
  useEscapeKey(handleEscape, isOnPage);

  return goBack;
}
