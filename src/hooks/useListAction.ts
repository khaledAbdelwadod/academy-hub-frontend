/** Runs a card's action (move, remove, …) on a list: one at a time, keeping the keyboard's place. */

import { useEffect, useRef, useState } from "react";

import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export interface ListAction {
  /** True from the start of an action until the list has been loaded again. */
  isBusy: boolean;
  /** The last action's failure, or null. */
  error: string | null;
  /** Show a failure that happened outside `run`: a small window's save that outlived its window. */
  showError: (message: string) => void;
  /**
   * Run an action and load the list again, whether it worked or not.
   *
   * @param action - The request.
   * @param fallback - The sentence shown when the failure has no message of its own.
   * @param focusIds - Element ids to focus afterwards: the first that exists and is not disabled.
   */
  run: (action: () => Promise<unknown>, fallback: string, focusIds: string[]) => void;
}

/**
 * Hold the list's buttons while an action runs. Disabled and moved buttons lose focus, so it is put back
 * when the action has finished.
 *
 * @param reload - Loads the list again; it must not reject.
 * @returns Whether an action is running, its error, `showError` and `run`.
 */
export function useListAction(reload: () => Promise<void>): ListAction {
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const focusIdsRef = useRef<string[]>([]);

  useEffect(() => {
    if (isBusy) return;
    const target = focusIdsRef.current
      .map((id) => document.getElementById(id))
      .find((element) => element !== null && !element.matches(":disabled"));
    focusIdsRef.current = [];
    target?.focus();
  }, [isBusy]);

  function run(action: () => Promise<unknown>, fallback: string, focusIds: string[]): void {
    focusIdsRef.current = focusIds;
    setIsBusy(true);
    setError(null);
    action()
      .catch((caught: unknown) => {
        const message = toErrorMessage(caught, fallback);
        logger.error("Academy profile action failed", { error: message });
        setError(message);
      })
      .then(reload)
      .finally(() => setIsBusy(false));
  }

  return { isBusy, error, showError: setError, run };
}
