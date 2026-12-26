/** The form for the signed-in user to edit their own name, phone, DOB, gender and language. */

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import type { AuthUser, ProfileUpdate } from "../../api/authApi";
import { updateProfile } from "../../api/authApi";
import { LANGUAGE_OPTIONS } from "../../i18n/languages";
import type { AppLanguage } from "../../i18n/languages";
import { useAuth } from "../../state/AuthContext";
import { toErrorMessage } from "../../utils/errorMessage";
import { GENDER_OPTIONS } from "../../utils/gender";
import type { Gender } from "../../utils/gender";
import { logger } from "../../utils/logger";
import { AuthButton } from "../ui/AuthButton";
import { DARK_ERROR_TEXT_CLASS } from "../ui/darkGlass";
import { FormField } from "../ui/FormField";
import { SelectField } from "../ui/SelectField";

type SaveState = { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

/** One row of fields: stacked on phones, three across on tablets, stacked again in the narrow laptop column. */
const FIELD_ROW_CLASS = "grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1";

/** The values typed into the form, as the API expects them. */
function readProfileUpdate(form: HTMLFormElement): ProfileUpdate {
  const data = new FormData(form);
  const read = (name: keyof ProfileUpdate): string => String(data.get(name) ?? "");

  return {
    first_name: read("first_name"),
    middle_name: read("middle_name"),
    last_name: read("last_name"),
    phone: read("phone"),
    date_of_birth: read("date_of_birth"),
    // Safe: both selects only offer values of these types.
    gender: read("gender") as Gender,
    preferred_language: read("preferred_language") as AppLanguage,
  };
}

/** First, middle and last name. */
function NameFields({ profile }: { profile: AuthUser }): ReactElement {
  return (
    <div className={FIELD_ROW_CLASS}>
      <FormField
        theme="glass"
        id="pf-first"
        name="first_name"
        label="First name"
        defaultValue={profile.first_name}
        required
      />
      <FormField
        theme="glass"
        id="pf-middle"
        name="middle_name"
        label="Middle name"
        optional
        defaultValue={profile.middle_name}
      />
      <FormField
        theme="glass"
        id="pf-last"
        name="last_name"
        label="Last name"
        defaultValue={profile.last_name}
        required
      />
    </div>
  );
}

/** Phone, date of birth, gender and preferred language. */
function PersonalFields({ profile }: { profile: AuthUser }): ReactElement {
  return (
    <>
      <div className={FIELD_ROW_CLASS}>
        <FormField
          theme="glass"
          id="pf-phone"
          name="phone"
          label="Phone number"
          defaultValue={profile.phone}
          required
        />
        <FormField
          theme="glass"
          id="pf-dob"
          name="date_of_birth"
          label="Date of birth"
          type="date"
          defaultValue={profile.date_of_birth}
          required
        />
        <SelectField
          theme="glass"
          id="pf-gender"
          name="gender"
          label="Gender"
          options={GENDER_OPTIONS}
          defaultValue={profile.gender}
          required
        />
      </div>

      <div className={FIELD_ROW_CLASS}>
        <SelectField
          theme="glass"
          id="pf-language"
          name="preferred_language"
          label="Preferred language"
          options={LANGUAGE_OPTIONS}
          defaultValue={profile.preferred_language}
          placeholder={null}
          required
        />
      </div>
    </>
  );
}

interface ProfileFormProps {
  /** The values the form starts with. */
  profile: AuthUser;
  /** Called with the profile the server returned after a successful save. */
  onSaved: (profile: AuthUser) => void;
}

/**
 * Edit and save the user's own profile. A successful save also updates the signed-in session.
 *
 * @param props - The starting values and what to do after saving.
 * @returns The form.
 */
export function ProfileForm({ profile, onSaved }: ProfileFormProps): ReactElement {
  const { signIn } = useAuth();
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    setSaveState({ status: "saving" });
    updateProfile(readProfileUpdate(event.currentTarget))
      .then((updated) => {
        onSaved(updated);
        setSaveState({ status: "idle" });
        signIn(updated);
      })
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not save your changes.");
        logger.error("Failed to save profile", { error: message });
        setSaveState({ status: "error", message });
      });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <NameFields profile={profile} />
      <PersonalFields profile={profile} />

      {saveState.status === "error" && <p className={DARK_ERROR_TEXT_CLASS}>{saveState.message}</p>}

      <AuthButton
        type="submit"
        theme="glass"
        fullWidth={false}
        disabled={saveState.status === "saving"}
      >
        {saveState.status === "saving" ? "Saving…" : "Save changes"}
      </AuthButton>
    </form>
  );
}
