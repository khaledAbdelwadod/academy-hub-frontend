/** The small window that adds a question to the join-request form. */

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import { useDialogSave } from "../../hooks/useDialogSave";
import { DarkDialog } from "../ui/DarkDialog";
import { DARK_ERROR_CLASS } from "../ui/darkGlass";
import { MINT_BUTTON_CLASS } from "../ui/darkStyles";
import { FormField } from "../ui/FormField";

interface QuestionDialogProps {
  /** Save the question. Rejects with the server's reason. */
  onSave: (label: string, required: boolean) => Promise<unknown>;
  onClose: () => void;
  /** Shows the message of a save that failed after the window had gone. */
  onLateFailure: (message: string) => void;
}

/**
 * The question's words and whether it must be answered.
 *
 * @param props - How to save the question, how to close the window, and where a late failure goes.
 * @returns The window.
 */
export function QuestionDialog({ onSave, onClose, onLateFailure }: QuestionDialogProps): ReactElement {
  const [label, setLabel] = useState("");
  const [isRequired, setIsRequired] = useState(true);
  const { isSaving, error, save } = useDialogSave(onClose, onLateFailure);

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const trimmed = label.trim();
    if (!trimmed) return;

    save(() => onSave(trimmed, isRequired), "Could not add that field.");
  }

  return (
    <DarkDialog title="New question" isBusy={isSaving} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField
          id="question-label"
          theme="glass"
          label="New field"
          dir="auto"
          maxLength={200}
          placeholder="e.g. Why do you want to join?"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
        />
        <label className="flex min-h-11 items-center gap-3">
          <input
            type="checkbox"
            checked={isRequired}
            onChange={(event) => setIsRequired(event.target.checked)}
            className="size-5 accent-mint"
          />
          Required
        </label>
        {error && (
          <p role="alert" className={DARK_ERROR_CLASS}>
            {error}
          </p>
        )}
        <button type="submit" disabled={isSaving || !label.trim()} className={MINT_BUTTON_CLASS}>
          {isSaving ? "Saving…" : "Add field"}
        </button>
      </form>
    </DarkDialog>
  );
}
