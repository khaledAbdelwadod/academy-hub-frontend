/** The form for designing a plan (or editing one): name, price, and one-time or repeating billing. */

import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";

import type { Plan, PlanBillingType, PlanInput, PlanIntervalUnit } from "../../api/academySubscriptionApi";
import { createPlan, updatePlan } from "../../api/academySubscriptionApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { DARK_INPUT_CLASS, DARK_LABEL_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";
import { FormActions } from "../ui/FormActions";
import { FormField } from "../ui/FormField";
import { SelectField } from "../ui/SelectField";

const BILLING_OPTIONS: { value: PlanBillingType; label: string }[] = [
  { value: "one_time", label: "One-time payment" },
  { value: "recurring", label: "Repeats" },
];

const UNIT_OPTIONS: { value: PlanIntervalUnit; label: string }[] = [
  { value: "day", label: "Days" },
  { value: "week", label: "Weeks" },
  { value: "month", label: "Months" },
  { value: "year", label: "Years" },
];

type SaveState = { status: "idle" } | { status: "saving" } | { status: "error"; message: string };

/** What the form holds, as the server wants it. */
function readPlanInput(data: FormData, billingType: PlanBillingType): PlanInput {
  const isRecurring = billingType === "recurring";
  // The casts are safe: both values come from selects that offer only UNIT_OPTIONS and BILLING_OPTIONS.
  return {
    name: String(data.get("name") ?? "").trim(),
    description: String(data.get("description") ?? "").trim(),
    price: String(data.get("price") ?? "").trim(),
    currency: String(data.get("currency") ?? "").trim().toUpperCase(),
    billing_type: billingType,
    interval_count: isRecurring ? Number(data.get("interval_count")) : null,
    interval_unit: isRecurring ? (String(data.get("interval_unit")) as PlanIntervalUnit) : "",
  };
}

interface PlanFormProps {
  subdomain: string;
  /** The plan being edited, or null to create one. */
  plan: Plan | null;
  /** Pre-fills the currency of a new plan (the currency the academy's other plans use). */
  defaultCurrency: string;
  onSaved: () => void;
  onCancel: () => void;
}

export function PlanForm({ subdomain, plan, defaultCurrency, onSaved, onCancel }: PlanFormProps): ReactElement {
  const [billingType, setBillingType] = useState<PlanBillingType>(plan?.billing_type ?? "recurring");
  const [saveState, setSaveState] = useState<SaveState>({ status: "idle" });
  const isRecurring = billingType === "recurring";

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const input = readPlanInput(new FormData(event.currentTarget), billingType);

    setSaveState({ status: "saving" });
    const request = plan ? updatePlan(subdomain, plan.id, input) : createPlan(subdomain, input);
    request
      .then(() => onSaved())
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not save that plan.");
        logger.error("Failed to save plan", { error: message });
        setSaveState({ status: "error", message });
      });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className={`grid grid-cols-1 items-start gap-4 lg:grid-cols-2 ${GLASS_CARD_CLASS}`}>
        <FormField
          id="plan-name"
          name="name"
          theme="glass"
          label="Plan name"
          dir="auto"
          placeholder="e.g. Monthly training"
          defaultValue={plan?.name}
          maxLength={200}
          required
        />
        <div className="flex flex-col gap-1.5">
          <label htmlFor="plan-description" className={`text-xs font-bold uppercase tracking-wider ${DARK_LABEL_CLASS}`}>
            Description{" "}
            <span className={`ms-1 font-medium normal-case tracking-normal ${DARK_MUTED_TEXT_CLASS}`}>(optional)</span>
          </label>
          <textarea
            id="plan-description"
            name="description"
            dir="auto"
            rows={3}
            defaultValue={plan?.description}
            className={`user-text w-full rounded-xl border px-3.5 py-3 text-sm ${DARK_INPUT_CLASS}`}
          />
        </div>
        <FormField
          id="plan-price"
          name="price"
          theme="glass"
          label="Price"
          type="number"
          min="0"
          step="0.01"
          defaultValue={plan?.price}
          required
        />
        <FormField
          id="plan-currency"
          name="currency"
          theme="glass"
          label="Currency"
          placeholder="EGP"
          maxLength={3}
          style={{ textTransform: "uppercase" }}
          defaultValue={plan?.currency ?? defaultCurrency}
          required
        />
        <SelectField
          id="plan-billing"
          theme="glass"
          label="Billing"
          options={BILLING_OPTIONS}
          placeholder={null}
          value={billingType}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => setBillingType(event.target.value as PlanBillingType)}
        />
        {isRecurring && (
          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="plan-interval-count"
              name="interval_count"
              theme="glass"
              label="Every"
              type="number"
              min="1"
              step="1"
              defaultValue={plan?.interval_count ?? 1}
              required
            />
            <SelectField
              id="plan-interval-unit"
              name="interval_unit"
              theme="glass"
              label="Unit"
              options={UNIT_OPTIONS}
              placeholder={null}
              defaultValue={plan?.interval_unit || "month"}
            />
          </div>
        )}
        {plan && (
          <p className={`text-sm lg:col-span-2 ${DARK_MUTED_TEXT_CLASS}`}>
            Changing the price or billing doesn&apos;t change members who are already subscribed - they keep what they
            were assigned with.
          </p>
        )}
      </div>
      <FormActions
        submitLabel={plan ? "Save changes" : "Create plan"}
        isSaving={saveState.status === "saving"}
        error={saveState.status === "error" ? saveState.message : null}
        onCancel={onCancel}
      />
    </form>
  );
}
