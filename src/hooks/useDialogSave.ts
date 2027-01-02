/** The save of a small window's form, which may outlive the window (a browser can close it mid-save). */

import { useEffect, useRef, useState } from "react";

import { toErrorMessage } from "../utils/errorMessage";
import { logger } from "../utils/logger";

export interface DialogSave {
  isSaving: boolean;
  /** The failed save's message, for the window to show. */
  error: string | null;
  /**
   * Run the request. The window closes when it works.
   *
   * @param request - The request.
   * @param fallback - The sentence shown when the failure has no message of its own.
   */
  save: (request: () => Promise<unknown>, fallback: string) => void;
}

/**
 * Keep a window's save state. Once the window is gone its save no longer closes anything (a newer window may
 * be open by then), and a failure is handed to the page instead.
 *
 * @param onClose - Closes the window.
 * @param onLateFailure - Shows the message of a save that failed after its window had gone.
 * @returns Whether a save is running, its error, and `save`.
 */
export function useDialogSave(onClose: () => void, onLateFailure: (message: string) => void): DialogSave {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  function save(request: () => Promise<unknown>, fallback: string): void {
    setIsSaving(true);
    setError(null);
    request()
      .then(() => {
        if (isMountedRef.current) onClose();
      })
      .catch((caught: unknown) => {
        const message = toErrorMessage(caught, fallback);
        logger.error("Failed to save from a small window", { error: message });
        if (!isMountedRef.current) {
          onLateFailure(message);
          return;
        }
        setError(message);
        setIsSaving(false);
      });
  }

  return { isSaving, error, save };
}
