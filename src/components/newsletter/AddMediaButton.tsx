/** The composer's "+ Media" button, which opens the picker for photos and video. */

import { useRef } from "react";
import type { ChangeEvent, ReactElement } from "react";

import { WIDE_TOOL_BUTTON_CLASS } from "./composerStyles";

interface AddMediaButtonProps {
  /** Called with the chosen files; not called if the picker is closed without a choice. */
  onChoose: (files: File[]) => void;
}

/**
 * The button and its hidden file input. The input is emptied after each choice, so the composer's list is
 * the only record and the same file can be chosen again after it was removed or posted.
 *
 * @param props - Where to send the chosen files.
 * @returns The button.
 */
export function AddMediaButton({ onChoose }: AddMediaButtonProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChoose(event: ChangeEvent<HTMLInputElement>): void {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (chosen.length > 0) onChoose(chosen);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label="Add photos or video"
        title="Add photos or video"
        className={WIDE_TOOL_BUTTON_CLASS}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="size-4"
        >
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M12 8v8M8 12h8" />
        </svg>
        Media
      </button>
      <input ref={inputRef} type="file" accept="image/*,video/*" multiple onChange={handleChoose} className="hidden" />
    </>
  );
}
