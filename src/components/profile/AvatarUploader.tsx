/** The button that lets the user pick a new profile picture and uploads it immediately. */

import { useRef, useState } from "react";
import type { ChangeEvent, ReactElement } from "react";

import { uploadAvatar } from "../../api/authApi";
import { useAuth } from "../../state/AuthContext";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { DARK_ERROR_TEXT_CLASS, DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";

type UploadState = { status: "idle" } | { status: "uploading" } | { status: "error"; message: string };

/**
 * Upload a new picture. The new one is saved to the signed-in session, which is what the Account window
 * shows at its top.
 *
 * @returns The button, with the error under it when an upload fails.
 */
export function AvatarUploader(): ReactElement {
  const { user, signIn } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<UploadState>({ status: "idle" });

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    setState({ status: "uploading" });
    uploadAvatar(file)
      .then((updated) => {
        setState({ status: "idle" });
        if (user) {
          signIn({ ...user, avatar: updated.avatar });
        }
      })
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not upload that image.");
        logger.error("Avatar upload failed", { error: message });
        setState({ status: "error", message });
      });
  }

  return (
    <div className="flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={state.status === "uploading"}
        className={`rounded-lg border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-60 ${DARK_FOCUS_RING_CLASS}`}
      >
        {state.status === "uploading" ? "Uploading…" : "Change avatar"}
      </button>
      <input ref={inputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
      {state.status === "error" && <p className={DARK_ERROR_TEXT_CLASS}>{state.message}</p>}
    </div>
  );
}
