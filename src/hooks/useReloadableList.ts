/** Loads one of an academy's lists (its locations, its join questions) and loads it again after a change. */

import { useCallback, useEffect, useState } from "react";

import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export type ListState<Item> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: Item[] };

export interface ReloadableList<Item> {
  state: ListState<Item>;
  /** Fetch again, keeping what is on screen until the answer arrives. It never rejects. */
  reload: () => Promise<void>;
  /** Fetch again after a failed load, showing the loading state. */
  retry: () => void;
}

/**
 * Fetch the list when the page opens.
 *
 * @param load - The API function that lists the items. It must be the same function on every render.
 * @param subdomain - The academy's subdomain.
 * @param fallback - The sentence shown when the failure has no message of its own.
 * @returns The load state, `reload` and `retry`.
 */
export function useReloadableList<Item>(
  load: (subdomain: string) => Promise<Item[]>,
  subdomain: string,
  fallback: string,
): ReloadableList<Item> {
  const [state, setState] = useState<ListState<Item>>({ status: "loading" });

  const reload = useCallback(
    () =>
      load(subdomain)
        .then((items) => setState({ status: "ready", items }))
        .catch((error: unknown) => {
          const message = toErrorMessage(error, fallback);
          logger.error("Failed to load a list", { error: message });
          setState({ status: "error", message });
        }),
    [load, subdomain, fallback],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  const retry = (): void => {
    setState({ status: "loading" });
    void reload();
  };

  return { state, reload, retry };
}
