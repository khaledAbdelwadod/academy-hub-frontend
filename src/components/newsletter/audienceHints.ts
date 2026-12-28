/** Remembers, on this device, that the "Who can see this?" hints have already been shown. */

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "academy-hub-audience-hints-seen";

const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isFirstTime(): boolean {
  return window.localStorage.getItem(STORAGE_KEY) === null;
}

/**
 * Whether the hints should still be on screen: until the first post or edit is sent with a choice.
 *
 * @returns True until `markAudienceHintsSeen` has been called on this device.
 */
export function useShowsAudienceHints(): boolean {
  return useSyncExternalStore(subscribe, isFirstTime);
}

/** Stop showing the hints: the user has made a choice and sent it. */
export function markAudienceHintsSeen(): void {
  window.localStorage.setItem(STORAGE_KEY, "yes");
  listeners.forEach((listener) => listener());
}
