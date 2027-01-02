/** The small window that adds a location, or changes one. */

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import type { Branch } from "../../api/branchApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { DarkDialog } from "../ui/DarkDialog";
import { DARK_ERROR_CLASS } from "../ui/darkGlass";
import { MINT_BUTTON_CLASS } from "../ui/darkStyles";
import { FormField } from "../ui/FormField";

export interface LocationValues {
  name: string;
  address: string;
  google_maps_url: string;
}

interface LocationDialogProps {
  /** The location being changed, or null to add one. */
  branch: Branch | null;
  /** Save the values. Rejects with the server's reason. */
  onSave: (values: LocationValues) => Promise<unknown>;
  onClose: () => void;
}

/**
 * A location's name, address and map link.
 *
 * @param props - The location being changed (or null), how to save it, and how to close the window.
 * @returns The window.
 */
export function LocationDialog({ branch, onSave, onClose }: LocationDialogProps): ReactElement {
  const [values, setValues] = useState<LocationValues>({
    name: branch?.name ?? "",
    address: branch?.address ?? "",
    google_maps_url: branch?.google_maps_url ?? "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function setValue(key: keyof LocationValues, value: string): void {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const name = values.name.trim();
    if (!name) return;

    setIsSaving(true);
    setError(null);
    onSave({ name, address: values.address.trim(), google_maps_url: values.google_maps_url.trim() })
      .then(onClose)
      .catch((caught: unknown) => {
        const message = toErrorMessage(caught, branch ? "Could not save that branch." : "Could not add that branch.");
        logger.error("Failed to save location", { error: message });
        setError(message);
        setIsSaving(false);
      });
  }

  return (
    <DarkDialog title={branch ? "Edit location" : "New location"} isBusy={isSaving} onClose={onClose}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <FormField
          id="location-name"
          theme="glass"
          label="Branch name"
          dir="auto"
          maxLength={200}
          placeholder="e.g. Downtown Branch"
          value={values.name}
          onChange={(event) => setValue("name", event.target.value)}
        />
        <FormField
          id="location-address"
          theme="glass"
          label="Branch address"
          optional
          dir="auto"
          value={values.address}
          onChange={(event) => setValue("address", event.target.value)}
        />
        <FormField
          id="location-maps"
          theme="glass"
          label="Branch location (Google Maps link)"
          optional
          type="url"
          dir="ltr"
          value={values.google_maps_url}
          onChange={(event) => setValue("google_maps_url", event.target.value)}
        />
        {error && (
          <p role="alert" className={DARK_ERROR_CLASS}>
            {error}
          </p>
        )}
        <button type="submit" disabled={isSaving || !values.name.trim()} className={`mt-1 ${MINT_BUTTON_CLASS}`}>
          {isSaving ? "Saving…" : branch ? "Save" : "Add branch"}
        </button>
      </form>
    </DarkDialog>
  );
}
