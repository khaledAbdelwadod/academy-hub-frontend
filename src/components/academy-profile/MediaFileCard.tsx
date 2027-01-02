/** One of the academy's files (logo, legal document, video) as a dark card: view it, upload or replace it. */

import { useRef, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";

import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { DARK_ERROR_CLASS, DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS, MINT_BUTTON_CLASS } from "../ui/darkStyles";

interface MediaFileCardProps {
  label: string;
  currentUrl: string | null;
  accept: string;
  onUpload: (file: File) => Promise<void>;
}

/**
 * The file's name, "View current file" or "Not uploaded", the button, and the failed upload's reason.
 *
 * @param props - The file's name and address, the types it takes, and the upload.
 * @returns The list item.
 */
export function MediaFileCard({ label, currentUrl, accept, onUpload }: MediaFileCardProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const action = currentUrl ? "Replace" : "Upload";

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setIsUploading(true);
    setError(null);
    onUpload(file)
      .catch((caught: unknown) => {
        const message = toErrorMessage(caught, "Upload failed.");
        logger.error("Failed to upload academy file", { file: label, error: message });
        setError(message);
      })
      .finally(() => setIsUploading(false));
  }

  return (
    <li className="flex min-w-0">
      <div className={`flex w-full flex-col gap-3 ${GLASS_CARD_CLASS}`}>
        <h2 className="text-lg font-bold">{label}</h2>
        <div className="flex flex-1 flex-col">
          {currentUrl ? (
            <a
              href={currentUrl}
              target="_blank"
              rel="noreferrer"
              className={`flex min-h-11 items-center self-start text-sm font-bold underline ${DARK_FOCUS_RING_CLASS}`}
            >
              View current file
            </a>
          ) : (
            <p className={`flex min-h-11 items-center text-sm ${DARK_MUTED_TEXT_CLASS}`}>Not uploaded</p>
          )}
        </div>
        <button
          type="button"
          aria-label={isUploading ? undefined : `${action} ${label.toLowerCase()}`}
          disabled={isUploading}
          onClick={() => inputRef.current?.click()}
          className={MINT_BUTTON_CLASS}
        >
          {isUploading ? "Uploading…" : action}
        </button>
        <input ref={inputRef} type="file" accept={accept} onChange={handleChange} className="hidden" />
        {error && (
          <p role="alert" className={DARK_ERROR_CLASS}>
            {error}
          </p>
        )}
      </div>
    </li>
  );
}
