/** The form to create or edit a calendar event: its details, and who it's for. */

import type { ReactElement } from "react";

import type { CalendarEvent } from "../../api/eventApi";
import { useEventForm } from "../../hooks/useEventForm";
import type { EventForm as EventFormState } from "../../hooks/useEventForm";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { ErrorBox } from "../ui/DarkStatus";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { FormActions } from "../ui/FormActions";
import { AudiencePicker } from "./AudiencePicker";
import { EventFields } from "./EventFields";

/** The teams and members to choose from, once they have loaded. */
function AudienceCard({ form }: { form: EventFormState }): ReactElement {
  const { optionsState } = form;

  return (
    <div className={`flex flex-col gap-4 ${GLASS_CARD_CLASS}`}>
      {optionsState.status === "loading" && (
        <p role="status" className={DARK_MUTED_TEXT_CLASS}>
          Loading who you can invite…
        </p>
      )}
      {optionsState.status === "error" && <ErrorBox message={optionsState.message} onRetry={form.retryOptions} />}
      {optionsState.status === "ready" && (
        <AudiencePicker
          options={optionsState.options}
          selectedTeamIds={form.teamIds}
          selectedMemberIds={form.memberIds}
          onToggleTeam={form.toggleTeam}
          onToggleMember={form.toggleMember}
        />
      )}
      {optionsState.status === "ready" && !form.hasAudience && (
        <p role="status" className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>
          Pick at least one team or member to invite.
        </p>
      )}
    </div>
  );
}

interface EventFormProps {
  subdomain: string;
  /** The event being edited, or null to create a new one. */
  event: CalendarEvent | null;
  /** The day ("YYYY-MM-DD") a new event starts on; ignored when editing. */
  defaultDay: string;
  onSaved: () => void;
  onCancel: () => void;
}

export function EventForm({ subdomain, event, defaultDay, onSaved, onCancel }: EventFormProps): ReactElement {
  const form = useEventForm(subdomain, event, defaultDay, onSaved);
  const { saveState } = form;

  return (
    <form onSubmit={form.handleSubmit} className="flex flex-col gap-4">
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <EventFields form={form} />
        <AudienceCard form={form} />
      </div>
      <FormActions
        submitLabel={event ? "Save changes" : "Create event"}
        isSaving={saveState.status === "saving"}
        error={saveState.status === "error" ? saveState.message : null}
        canSubmit={form.canSubmit}
        onCancel={onCancel}
      />
    </form>
  );
}
