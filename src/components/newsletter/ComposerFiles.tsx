/** The composer's "Add photos/video" button and the names of the chosen files. */

import { useRef } from "react";
import type { ChangeEvent, ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";

interface ComposerFilesProps {
  files: File[];
  onChange: (files: File[]) => void;
}

/**
 * Choose files and take them off again. The file input is emptied after each choice, so the list shown here
 * is the only record and the same file can be chosen again after it was removed or posted.
 *
 * @param props - The chosen files and how to change them.
 * @returns The button and the file names.
 */
export function ComposerFiles({ files, onChange }: ComposerFilesProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChoose(event: ChangeEvent<HTMLInputElement>): void {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (chosen.length > 0) onChange(chosen);
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <SmallButton type="button" variant="dark" onClick={() => inputRef.current?.click()}>
        <span aria-hidden="true">+ </span>
        Add photos/video
      </SmallButton>
      <input ref={inputRef} type="file" accept="image/*,video/*" multiple onChange={handleChoose} className="hidden" />

      {files.length > 0 && (
        <ul className="flex max-w-full flex-wrap gap-1.5">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${index}`}
              className="flex max-w-full items-center gap-1.5 rounded-full border border-white/20 bg-white/10 ps-2.5 pe-1 text-xs text-white"
            >
              <bdi className="truncate">{file.name}</bdi>
              <button
                type="button"
                onClick={() => onChange(files.filter((_, i) => i !== index))}
                aria-label={`Remove ${file.name}`}
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-base text-white/70 hover:text-red-300 ${DARK_FOCUS_RING_CLASS}`}
              >
                &times;
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
