/** The team form in the dark style, for a new team and for editing one. */

import type { FormEvent, ReactElement } from "react";

import type { TeamDetail } from "../../api/teamApi";
import { useTeamForm } from "../../hooks/useTeamForm";
import { TEAM_GENDER_OPTIONS } from "../../utils/gender";
import {
  DARK_ERROR_CLASS,
  DARK_ERROR_TEXT_CLASS,
  DARK_FOCUS_RING_CLASS,
  DARK_GLASS_CLASS,
  DARK_INPUT_CLASS,
  DARK_LABEL_CLASS,
} from "../ui/darkGlass";
import { FormField } from "../ui/FormField";
import { SavingDialog } from "../ui/SavingDialog";
import { SelectField } from "../ui/SelectField";
import { TeamImageField } from "./TeamImageField";
import { TeamPeoplePicker } from "./TeamPeoplePicker";

const BUTTON_CLASS = `h-12 flex-1 rounded-full border text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 sm:flex-none sm:px-10 ${DARK_FOCUS_RING_CLASS}`;

/** The id of each value's control, to move focus to the first one missing. */
const FIELD_IDS = { name: "team-name", gender: "team-gender" } as const;

function FieldError({ message }: { message: string | undefined }): ReactElement | null {
  if (!message) return null;
  return (
    <p role="alert" className={DARK_ERROR_TEXT_CLASS}>
      {message}
    </p>
  );
}

type Form = ReturnType<typeof useTeamForm>;

/** The picture, name, gender and description. */
function TeamDetailsFields({ form, image }: { form: Form; image: string | null }): ReactElement {
  const { errors } = form;

  return (
    <div
      className={`flex min-w-0 flex-col gap-4 rounded-[22px] p-4 text-white ${DARK_GLASS_CLASS}`}
    >
      <TeamImageField
        current={image}
        change={form.picture}
        error={errors.image}
        disabled={form.isSaving}
        onChoose={form.choosePicture}
        onRemove={form.removePicture}
      />
      <div className="flex flex-col gap-1">
        <FormField
          id={FIELD_IDS.name}
          theme="glass"
          label="Team name"
          dir="auto"
          value={form.name}
          onChange={(event) => form.setName(event.target.value)}
          maxLength={200}
          placeholder="e.g. U12 Reds"
          aria-required="true"
          aria-invalid={Boolean(errors.name)}
        />
        <FieldError message={errors.name} />
      </div>
      <div className="flex flex-col gap-1">
        <SelectField
          id={FIELD_IDS.gender}
          theme="glass"
          label="Gender"
          options={TEAM_GENDER_OPTIONS}
          value={form.gender}
          onChange={(event) => form.setGender(event.target.value)}
          aria-required="true"
          aria-invalid={Boolean(errors.gender)}
        />
        <FieldError message={errors.gender} />
      </div>
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="team-description"
          className={`text-xs font-bold uppercase tracking-wider ${DARK_LABEL_CLASS}`}
        >
          Description
        </label>
        <textarea
          id="team-description"
          dir="auto"
          rows={3}
          value={form.description}
          onChange={(event) => form.setDescription(event.target.value)}
          className={`user-text w-full rounded-xl border px-3.5 py-3 text-sm ${DARK_INPUT_CLASS}`}
        />
        <FieldError message={errors.description} />
      </div>
    </div>
  );
}

interface TeamFormProps {
  subdomain: string;
  /** The team being edited, or null for a new one. */
  team: TeamDetail | null;
  onSaved: (teamId: number) => void;
  /** Given the team's id when it exists, which a new one does after a refused picture. */
  onCancel: (teamId: number | null) => void;
}

/**
 * The form: the team's details, its coach and its players, then Save and Cancel.
 *
 * @param props - The academy, the team if any, and what saving and cancelling do.
 * @returns The form.
 */
export function TeamForm({ subdomain, team, onSaved, onCancel }: TeamFormProps): ReactElement {
  const form = useTeamForm(subdomain, team, onSaved);
  const { errors, coach } = form;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    const failed = await form.save();
    const invalid = failed.name ? "name" : failed.gender ? "gender" : null;
    if (invalid) document.getElementById(FIELD_IDS[invalid])?.focus();
  }

  return (
    <form noValidate onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <TeamDetailsFields form={form} image={team?.image ?? null} />
        <div className="flex min-w-0 flex-col gap-4">
          <TeamPeoplePicker
            subdomain={subdomain}
            role="coach"
            initial={team?.coach ? [team.coach] : []}
            chosen={new Map(coach ? [[coach.id, coach]] : [])}
            onChoose={(person, isChosen) => form.setCoach(isChosen ? person : null)}
            onChooseNone={() => form.setCoach(null)}
            error={errors.coach_id}
          />
          <TeamPeoplePicker
            subdomain={subdomain}
            role="player"
            initial={team?.players ?? []}
            chosen={form.players}
            onChoose={form.togglePlayer}
            hint="A player already on another team will be moved to this one."
            error={errors.player_ids}
          />
        </div>
      </div>

      {errors.form && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {errors.form}
        </p>
      )}
      {/* The picture's message can be far above on a phone, so a short one sits by the buttons. */}
      {errors.image && (
        <p className={`sm:self-end ${DARK_ERROR_CLASS}`}>
          The team was saved, but the picture wasn’t. See above.
        </p>
      )}
      <div className="flex gap-2 sm:justify-end">
        <button
          type="button"
          disabled={form.isSaving}
          onClick={() => onCancel(form.teamId)}
          className={`${BUTTON_CLASS} border-white/25 bg-neutral-950/75 text-white enabled:hover:bg-neutral-800`}
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={form.isSaving}
          className={`${BUTTON_CLASS} border-mint bg-mint text-white enabled:hover:bg-mint/85`}
        >
          {form.isSaving ? "Saving…" : "Save"}
        </button>
      </div>
      {form.isSaving && <SavingDialog />}
    </form>
  );
}
