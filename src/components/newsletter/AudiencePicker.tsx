/** "Who can see this?": one segmented choice between Members, Visitors and Everyone (decision 0040). */

import { useId } from "react";
import type { ReactElement } from "react";

import { POST_AUDIENCES } from "../../api/newsletterApi";
import type { PostAudience } from "../../api/newsletterApi";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { useShowsAudienceHints } from "./audienceHints";
import { AUDIENCE_HINT, AUDIENCE_LABEL } from "./audienceLabels";

/** The visible segment of one choice; the real radio button before it is hidden but keeps focus and keys. */
const SEGMENT_CLASS =
  "flex h-9 items-center justify-center rounded-lg px-1 text-xs font-bold transition-colors " +
  "text-white/70 hover:bg-white/10 hover:text-white peer-checked:bg-white peer-checked:text-black " +
  "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-white";

interface AudiencePickerProps {
  value: PostAudience;
  onChange: (audience: PostAudience) => void;
  disabled?: boolean;
}

/**
 * Three radio buttons drawn as one segmented control, so the arrow keys work as in any radio group. The
 * first time, a line under the control explains each choice; afterwards the lines are for screen readers
 * only.
 *
 * @param props - The chosen audience, what to call on a change, and whether it can be changed now.
 * @returns The labelled group.
 */
export function AudiencePicker({ value, onChange, disabled = false }: AudiencePickerProps): ReactElement {
  const name = useId();
  const showsHints = useShowsAudienceHints();

  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-1.5 text-xs font-bold text-white">Who can see this?</legend>
      <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/20 bg-black/30 p-1">
        {POST_AUDIENCES.map((audience) => (
          <label key={audience} className="min-w-0 cursor-pointer">
            <input
              type="radio"
              name={name}
              value={audience}
              checked={value === audience}
              onChange={() => onChange(audience)}
              aria-labelledby={`${name}-${audience}`}
              aria-describedby={`${name}-${audience}-hint`}
              className="peer sr-only"
            />
            <span id={`${name}-${audience}`} className={SEGMENT_CLASS}>
              {AUDIENCE_LABEL[audience]}
            </span>
          </label>
        ))}
      </div>
      <ul className={showsHints ? `mt-1.5 text-xs ${DARK_MUTED_TEXT_CLASS}` : "sr-only"}>
        {POST_AUDIENCES.map((audience) => (
          <li key={audience}>
            <span aria-hidden="true" className="font-semibold text-white">
              {AUDIENCE_LABEL[audience]}:{" "}
            </span>
            <span id={`${name}-${audience}-hint`}>{AUDIENCE_HINT[audience]}</span>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}
