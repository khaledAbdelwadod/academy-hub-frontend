/** The team form's picture: a preview with choose, change and remove. Nothing is sent until Save. */

import { useEffect, useRef } from "react";
import type { ChangeEvent, ReactElement } from "react";

import type { PictureChange } from "../../hooks/useTeamForm";
import { DARK_ERROR_TEXT_CLASS, DARK_LABEL_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { TeamPicture } from "./TeamPicture";

interface TeamImageFieldProps {
  /** The picture the team has now, or null. */
  current: string | null;
  change: PictureChange;
  error: string | undefined;
  disabled: boolean;
  onChoose: (file: File) => void;
  onRemove: () => void;
}

/**
 * The preview and its buttons, with the server's refusal under them.
 *
 * @param props - The team's picture, what Save will do with it, the error and the actions.
 * @returns The field.
 */
export function TeamImageField(props: TeamImageFieldProps): ReactElement {
  const { current, change, error, disabled, onChoose, onRemove } = props;
  const inputRef = useRef<HTMLInputElement>(null);
  const kept = change.kind === "keep" ? current : null;
  const shown = change.kind === "new" ? change.previewUrl : kept;
  const fieldRef = useRef<HTMLDivElement>(null);

  // A refused picture is brought into view, with focus on its first button. It waits for saving to
  // end, because a disabled button takes no focus.
  useEffect(() => {
    if (!error || disabled) return;
    fieldRef.current?.querySelector("button")?.focus({ preventScroll: true });
    fieldRef.current?.scrollIntoView({ block: "center" });
  }, [error, disabled]);

  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    // Emptied, so choosing the same file again is noticed.
    event.target.value = "";
    if (file) onChoose(file);
  }

  return (
    <div
      ref={fieldRef}
      role="group"
      aria-labelledby="team-picture-label"
      className="flex flex-col gap-2"
    >
      <span
        id="team-picture-label"
        className={`text-xs font-bold uppercase tracking-wider ${DARK_LABEL_CLASS}`}
      >
        Picture
      </span>
      <TeamPicture image={shown} isEager className="rounded-xl border border-white/15" />
      <div className="flex flex-wrap gap-2">
        {/* type="button": inside a form a button submits it otherwise. */}
        <SmallButton
          type="button"
          variant="dark"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
          aria-describedby={error ? "team-picture-error" : undefined}
        >
          {shown ? "Change picture" : "Choose picture"}
        </SmallButton>
        {shown && (
          <SmallButton type="button" variant="dark" disabled={disabled} onClick={onRemove}>
            Remove picture
          </SmallButton>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={handleChange}
        className="hidden"
      />
      {error && (
        <p id="team-picture-error" role="alert" className={DARK_ERROR_TEXT_CLASS}>
          {error}
        </p>
      )}
    </div>
  );
}
