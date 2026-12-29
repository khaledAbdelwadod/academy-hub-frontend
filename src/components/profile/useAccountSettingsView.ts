/** Which view the Account window shows, and the history entry that makes the Back button leave the settings. */

import { useCallback, useEffect, useRef, useState } from "react";

import { useEscapeKey } from "../../hooks/useEscapeKey";
import { hasOpenDialog, isTextEntryTarget } from "../../utils/keyboardGuards";
import { logger } from "../../utils/logger";
import { isAccountPanelId } from "./accountPanelList";
import type { AccountPanelId } from "./accountPanelList";

/** Marks the history entry that opening the settings view adds; its value is the panel asked for. */
const SETTINGS_ENTRY_MARK = "accountSettingsPanel";

interface ViewState {
  /** The panel the settings view was opened for, or null on the main view. */
  panel: AccountPanelId | null;
  /** The panel just left, so the main view can give focus back to its button. */
  leftPanel: AccountPanelId | null;
  /** True when the user has just pressed a button; false when the history brought the view back. */
  isPressed: boolean;
}

export interface AccountSettingsViewControls extends ViewState {
  /** Show the settings view at a panel. */
  open: (panel: AccountPanelId) => void;
  /** Go back to the main view. It is idempotent. */
  close: () => void;
}

/** The current history entry's data, as a plain object (React Router keeps its own data in it). */
function readHistoryState(): Record<string, unknown> {
  const state: unknown = window.history.state;
  return typeof state === "object" && state !== null ? { ...state } : {};
}

/** The panel named by the current history entry, or null when it is not a settings entry. */
function readMarkedPanel(): AccountPanelId | null {
  const value = readHistoryState()[SETTINGS_ENTRY_MARK];
  return isAccountPanelId(value) ? value : null;
}

/**
 * Whether the Account window's settings view is the current history entry, so that Esc means "leave the
 * settings" rather than "leave the page" (the Account window is also on the academy page).
 *
 * @returns True while the settings view's entry is current.
 */
export function isAccountSettingsOpen(): boolean {
  return readMarkedPanel() !== null;
}

/**
 * Switch the Account window between its main view and its settings view.
 *
 * Opening adds a history entry with the same address (the router's own data is copied into it), so the
 * browser's and the phone's Back button return to the main view. The view always follows the entry: coming
 * back to a settings entry (from a page, or with Forward) shows the settings again, so Back is never a press
 * that does nothing. The Back button on screen and Esc step back in history too, so there is one path.
 * Esc is left alone while the user types or has a window open.
 *
 * @returns The view's state, and the functions to open and close the settings.
 */
export function useAccountSettingsView(): AccountSettingsViewControls {
  const [view, setView] = useState<ViewState>(() => ({
    panel: readMarkedPanel(),
    leftPanel: null,
    isPressed: false,
  }));
  const isClosingRef = useRef(false);

  const showPanel = useCallback((panel: AccountPanelId | null) => {
    setView((previous) =>
      previous.panel === panel ? previous : { panel, leftPanel: previous.panel, isPressed: false },
    );
  }, []);

  const open = useCallback((panel: AccountPanelId) => {
    isClosingRef.current = false;
    window.history.pushState({ ...readHistoryState(), [SETTINGS_ENTRY_MARK]: panel }, "");
    logger.debug("Account settings opened", { panel });
    setView({ panel, leftPanel: null, isPressed: true });
  }, []);

  const close = useCallback(() => {
    if (isClosingRef.current) return;
    if (readMarkedPanel() !== null) {
      isClosingRef.current = true;
      window.history.back();
    } else {
      // Something replaced the settings entry, so there is nothing to step back from.
      logger.warn("Account settings closed without their history entry");
      showPanel(null);
    }
  }, [showPanel]);

  useEffect(() => {
    function handlePopState(): void {
      isClosingRef.current = false;
      showPanel(readMarkedPanel());
    }
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [showPanel]);

  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      if (isTextEntryTarget(event.target) || hasOpenDialog()) return;
      event.preventDefault();
      close();
    },
    [close],
  );
  useEscapeKey(handleEscape, view.panel !== null);

  return { ...view, open, close };
}
