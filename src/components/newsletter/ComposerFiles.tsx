/** The names of the files chosen for a new post, each with a button to take it off again. */

import type { ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";

interface ComposerFilesProps {
  files: File[];
  onChange: (files: File[]) => void;
}

/**
 * The list of chosen files.
 *
 * @param props - The chosen files and how to change them.
 * @returns The file names, or null when none are chosen.
 */
export function ComposerFiles({ files, onChange }: ComposerFilesProps): ReactElement | null {
  if (files.length === 0) return null;

  return (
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
  );
}
