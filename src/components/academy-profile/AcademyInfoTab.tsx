/** The Academy Profile "Info" tab: read-only name and web address, editable contact details and description. */

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import type { ManagerAcademyProfile } from "../../api/managerAcademyApi";
import { updateMyAcademyProfile } from "../../api/managerAcademyApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { DARK_ERROR_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS, MINT_BUTTON_CLASS } from "../ui/darkStyles";
import { FormField } from "../ui/FormField";
import { SavingDialog } from "../ui/SavingDialog";

interface AcademyInfoTabProps {
  subdomain: string;
  profile: ManagerAcademyProfile;
  onSaved: (profile: ManagerAcademyProfile) => void;
}

type SaveState = { status: "idle" } | { status: "saving" } | { status: "saved" } | { status: "error"; message: string };

/** A value the manager can see but not change. */
function Fact({ label, value }: { label: string; value: string }): ReactElement {
  return (
    <div className="min-w-0 [overflow-wrap:anywhere]">
      <dt className={`text-xs font-bold uppercase tracking-wider ${DARK_MUTED_TEXT_CLASS}`}>{label}</dt>
      <dd className="text-lg font-bold">
        <bdi>{value}</bdi>
      </dd>
    </div>
  );
}

/**
 * The form with "Save changes".
 *
 * @param props - The academy's subdomain and profile, and what takes the saved details.
 * @returns The tab's content.
 */
export function AcademyInfoTab({ subdomain, profile, onSaved }: AcademyInfoTabProps): ReactElement {
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });
  const isSaving = saveState.status === "saving";

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const data = new FormData(event.currentTarget);

    setSaveState({ status: "saving" });
    updateMyAcademyProfile(subdomain, {
      contact_email: String(data.get("contact_email") ?? ""),
      contact_phone: String(data.get("contact_phone") ?? ""),
      description: String(data.get("description") ?? ""),
    })
      .then((updated) => {
        onSaved(updated);
        setSaveState({ status: "saved" });
      })
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not save the academy profile.");
        logger.error("Failed to save academy profile", { error: message });
        setSaveState({ status: "error", message });
      });
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-[900px] flex-col gap-4">
      <div className={`grid grid-cols-1 items-start gap-4 lg:grid-cols-2 ${GLASS_CARD_CLASS}`}>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
          <Fact label="Academy name" value={profile.name} />
          <Fact label="Web address" value={`${profile.subdomain}.academy-hub.net`} />
        </dl>
        <FormField
          id="ap-email"
          name="contact_email"
          theme="glass"
          label="Contact email"
          type="email"
          dir="ltr"
          defaultValue={profile.contact_email}
        />
        <FormField
          id="ap-phone"
          name="contact_phone"
          theme="glass"
          label="Contact phone"
          defaultValue={profile.contact_phone}
        />
        <div className="lg:col-span-2">
          <FormField
            id="ap-description"
            name="description"
            theme="glass"
            label="Description"
            optional
            dir="auto"
            defaultValue={profile.description}
          />
        </div>
      </div>

      {saveState.status === "error" && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {saveState.message}
        </p>
      )}
      <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:justify-end">
        {/* Always there, so a screen reader hears "Saved." when it appears. */}
        <p role="status" className="text-center font-bold text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.8)]">
          {saveState.status === "saved" ? "Saved." : ""}
        </p>
        <button type="submit" disabled={isSaving} className={`h-12 sm:px-10 ${MINT_BUTTON_CLASS}`}>
          {isSaving ? "Saving…" : "Save changes"}
        </button>
      </div>
      {isSaving && <SavingDialog />}
    </form>
  );
}
