/** The end of a Subscriptions form page: the failed save's message, then Cancel and the save button. */

import type { ReactElement } from "react";

import { SavingDialog } from "../teams/SavingDialog";
import { DARK_ERROR_CLASS } from "../ui/darkGlass";
import { MINT_BUTTON_CLASS, OUTLINE_BUTTON_CLASS } from "./darkStyles";

interface FormActionsProps {
  /** The save button's words when idle. */
  submitLabel: string;
  isSaving: boolean;
  error: string | null;
  canSubmit?: boolean;
  onCancel: () => void;
}

export function FormActions({
  submitLabel,
  isSaving,
  error,
  canSubmit = true,
  onCancel,
}: FormActionsProps): ReactElement {
  return (
    <>
      {error && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {error}
        </p>
      )}
      <div className="flex gap-2 sm:justify-end">
        <button
          type="button"
          disabled={isSaving}
          onClick={onCancel}
          className={`h-12 flex-1 sm:flex-none sm:px-10 ${OUTLINE_BUTTON_CLASS}`}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving || !canSubmit}
          className={`h-12 flex-1 sm:flex-none sm:px-10 ${MINT_BUTTON_CLASS}`}
        >
          {isSaving ? "Saving…" : submitLabel}
        </button>
      </div>
      {isSaving && <SavingDialog />}
    </>
  );
}
