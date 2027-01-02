/** The Subscriptions page's "Plans" section: the plans the manager designed, with create/edit/archive/delete. */

import { useState } from "react";
import type { ReactElement } from "react";

import type { Plan } from "../../api/academySubscriptionApi";
import { deletePlan, updatePlan } from "../../api/academySubscriptionApi";
import type { PlansState } from "../../hooks/usePlans";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { AddButton } from "../ui/AddButton";
import type { CardMenuItem } from "../ui/CardMenu";
import { DARK_ERROR_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { CARD_GRID_CLASS, GLASS_CARD_CLASS } from "../ui/darkStyles";
import { ErrorBox, LoadingCards } from "../ui/DarkStatus";
import { PlanCard } from "./PlanCard";

interface PlansTabProps {
  subdomain: string;
  plansState: PlansState;
  /** Fetch the plans again after any change. */
  onChanged: () => void;
  onNewPlan: () => void;
  onEditPlan: (planId: number) => void;
}

/** The cards, or what stands in for them. */
function PlanList({
  plansState,
  actionsFor,
  onRetry,
}: {
  plansState: PlansState;
  actionsFor: (plan: Plan) => CardMenuItem[];
  onRetry: () => void;
}): ReactElement {
  if (plansState.status === "loading") return <LoadingCards label="Loading plans…" gridClassName={CARD_GRID_CLASS} />;
  if (plansState.status === "error") return <ErrorBox message={plansState.message} onRetry={onRetry} />;
  if (plansState.plans.length === 0) {
    return <p className={`text-center ${GLASS_CARD_CLASS} py-8`}>No plans yet - create your first one above.</p>;
  }
  return (
    <ul role="list" aria-label="Plans" className={CARD_GRID_CLASS}>
      {plansState.plans.map((plan) => (
        <PlanCard key={plan.id} plan={plan} actions={actionsFor(plan)} />
      ))}
    </ul>
  );
}

export function PlansTab({ subdomain, plansState, onChanged, onNewPlan, onEditPlan }: PlansTabProps): ReactElement {
  const [actionError, setActionError] = useState<string | null>(null);

  function runAction(action: Promise<unknown>, fallback: string): void {
    setActionError(null);
    action.then(onChanged).catch((error: unknown) => {
      const message = toErrorMessage(error, fallback);
      logger.error("Plan action failed", { error: message });
      setActionError(message);
    });
  }

  function handleDelete(plan: Plan): void {
    if (!window.confirm(`Delete the plan "${plan.name}"?`)) return;
    runAction(deletePlan(subdomain, plan.id), "Could not delete that plan.");
  }

  function actionsFor(plan: Plan): CardMenuItem[] {
    const toggle = (): void =>
      runAction(updatePlan(subdomain, plan.id, { is_active: !plan.is_active }), "Could not update that plan.");
    return [
      { label: "Edit", onSelect: () => onEditPlan(plan.id) },
      { label: plan.is_active ? "Archive" : "Restore", onSelect: toggle },
      { label: "Delete", onSelect: () => handleDelete(plan), isDanger: true },
    ];
  }

  return (
    <>
      <div className={`flex flex-wrap items-center gap-3 ${GLASS_CARD_CLASS}`}>
        <p className={`min-w-44 flex-1 text-sm ${DARK_MUTED_TEXT_CLASS}`}>
          Design your own plans, then assign them to members from Subscribers.
        </p>
        <AddButton label="New plan" onClick={onNewPlan}>
          Plan
        </AddButton>
      </div>

      {actionError && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {actionError}
        </p>
      )}
      <PlanList plansState={plansState} actionsFor={actionsFor} onRetry={onChanged} />
    </>
  );
}
