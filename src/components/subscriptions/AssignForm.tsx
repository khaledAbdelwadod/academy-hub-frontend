/** The form for subscribing several members to one plan at once. */

import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";

import type { Plan } from "../../api/academySubscriptionApi";
import { assignPlan } from "../../api/academySubscriptionApi";
import { toDateKey } from "../../utils/calendarDates";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { FormActions } from "../ui/FormActions";
import { FormField } from "../ui/FormField";
import { SelectField } from "../ui/SelectField";
import { MemberPickList } from "./MemberPickList";

type SaveState = { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

interface AssignFormProps {
  subdomain: string;
  /** The plans that can be assigned (archived ones are left out by the caller). */
  plans: Plan[];
  /** Called after assigning, with how many members were subscribed and how many were already on the plan. */
  onAssigned: (result: { created: number; skipped: number }) => void;
  onCancel: () => void;
}

export function AssignForm({ subdomain, plans, onAssigned, onCancel }: AssignFormProps): ReactElement {
  const [planId, setPlanId] = useState(plans.length === 1 ? String(plans[0]?.id) : "");
  const [startedOn, setStartedOn] = useState(toDateKey(new Date()));
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });
  const isSaving = saveState.status === "saving";

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    setSaveState({ status: "saving" });
    assignPlan(subdomain, { plan_id: Number(planId), membership_ids: [...selected], started_on: startedOn })
      .then((result) => onAssigned({ created: result.created.length, skipped: result.skipped }))
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not assign that plan.");
        logger.error("Failed to assign plan", { error: message });
        setSaveState({ status: "error", message });
      });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className={`flex flex-col gap-4 ${GLASS_CARD_CLASS}`}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <SelectField
            id="assign-plan"
            theme="glass"
            label="Plan"
            options={plans.map((plan) => ({ value: String(plan.id), label: plan.name }))}
            value={planId}
            onChange={(event: ChangeEvent<HTMLSelectElement>) => setPlanId(event.target.value)}
            required
          />
          <FormField
            id="assign-start"
            theme="glass"
            label="Starts on"
            type="date"
            value={startedOn}
            onChange={(event: ChangeEvent<HTMLInputElement>) => setStartedOn(event.target.value)}
            required
          />
        </div>
        <MemberPickList subdomain={subdomain} selected={selected} onChange={setSelected} />
      </div>
      <FormActions
        submitLabel="Assign plan"
        isSaving={isSaving}
        error={saveState.status === "error" ? saveState.message : null}
        canSubmit={planId !== "" && selected.size > 0 && startedOn !== ""}
        onCancel={onCancel}
      />
    </form>
  );
}
