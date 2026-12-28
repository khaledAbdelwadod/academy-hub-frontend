/** "Show to:" with a Members and a Public checkbox (decisions 0040 and 0042). */

import { useId } from "react";
import type { ReactElement } from "react";

import type { PostAudience } from "../../api/newsletterApi";
import { DARK_ERROR_TEXT_CLASS, DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { AUDIENCE_LABEL } from "./audienceLabels";

/** The audience the two checkboxes stand for; null when neither is checked. */
function toAudience(showsMembers: boolean, showsPublic: boolean): PostAudience | null {
  if (showsMembers && showsPublic) return "everyone";
  if (showsMembers) return "members";
  return showsPublic ? "visitors" : null;
}

interface AudienceCheckboxProps {
  label: string;
  isChecked: boolean;
  describedBy: string;
  onChange: (isChecked: boolean) => void;
}

/** One labelled checkbox, 24 px, mint when checked. */
function AudienceCheckbox({ label, isChecked, describedBy, onChange }: AudienceCheckboxProps): ReactElement {
  return (
    <label className="flex min-h-8 cursor-pointer items-center gap-1.5 text-xs font-semibold text-white">
      <input
        type="checkbox"
        checked={isChecked}
        onChange={(event) => onChange(event.target.checked)}
        aria-describedby={describedBy}
        className={`size-6 shrink-0 cursor-pointer accent-mint scheme-dark ${DARK_FOCUS_RING_CLASS}`}
      />
      {label}
    </label>
  );
}

interface AudiencePickerProps {
  /** Null while neither box is checked; the post cannot be sent then. */
  value: PostAudience | null;
  onChange: (audience: PostAudience | null) => void;
  disabled?: boolean;
}

/**
 * The two checkboxes on one line, and a short hint under them while neither is checked.
 *
 * @param props - The chosen audience, what to call on a change, and whether it can be changed now.
 * @returns The labelled group.
 */
export function AudiencePicker({ value, onChange, disabled = false }: AudiencePickerProps): ReactElement {
  const hintId = useId();
  const showsMembers = value === "members" || value === "everyone";
  const showsPublic = value === "visitors" || value === "everyone";

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="sr-only">Show to</legend>
      {/* Small text and gaps, so all three fit on one line in the window on a 360 px phone. */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span aria-hidden="true" className="text-xs font-bold text-white">
          Show to:
        </span>
        <AudienceCheckbox
          label={AUDIENCE_LABEL.members}
          isChecked={showsMembers}
          describedBy={hintId}
          onChange={(isChecked) => onChange(toAudience(isChecked, showsPublic))}
        />
        <AudienceCheckbox
          label={AUDIENCE_LABEL.visitors}
          isChecked={showsPublic}
          describedBy={hintId}
          onChange={(isChecked) => onChange(toAudience(showsMembers, isChecked))}
        />
      </div>
      {/* Always in the page, so screen readers hear the hint when it appears. */}
      <p id={hintId} role="status" className={DARK_ERROR_TEXT_CLASS}>
        {value === null ? "Choose who sees this post" : ""}
      </p>
    </fieldset>
  );
}
