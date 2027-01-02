/** The plan form as a page: /subscriptions/plans/new adds a plan, /subscriptions/plans/:planId/edit changes one. */

import { useEffect } from "react";
import type { ReactElement } from "react";
import { useLocation, useParams } from "react-router-dom";

import { FORM_PAGE_CLASS, GLASS_CARD_CLASS } from "../components/subscriptions/darkStyles";
import { ErrorBox, LoadingCards } from "../components/subscriptions/DarkStatus";
import { PlanForm } from "../components/subscriptions/PlanForm";
import { parseId } from "../components/subscriptions/subscriptionNavigation";
import { useLeaveToList } from "../hooks/useLeaveToList";
import { usePlans } from "../hooks/usePlans";
import { getAcademySubdomain } from "../utils/subdomain";
import { useShellContext } from "./shellContext";

/** The page for a new plan. */
function NewPlan({ subdomain }: { subdomain: string }): ReactElement {
  const { state } = usePlans(subdomain);
  const leave = useLeaveToList();

  // The form waits for the other plans, whose currency it starts with; if they can't be loaded it starts empty.
  return (
    <div className={FORM_PAGE_CLASS}>
      {state.status === "loading" ? (
        <LoadingCards label="Loading…" />
      ) : (
        <PlanForm
          subdomain={subdomain}
          plan={null}
          defaultCurrency={state.status === "ready" ? (state.plans[0]?.currency ?? "") : ""}
          onSaved={leave}
          onCancel={leave}
        />
      )}
    </div>
  );
}

/** The page for one existing plan. */
function EditPlan({ subdomain, planId }: { subdomain: string; planId: number | null }): ReactElement {
  const { state, reload } = usePlans(subdomain);
  const leave = useLeaveToList();
  const { pathname } = useLocation();
  const { setPageTitle } = useShellContext();

  useEffect(() => {
    setPageTitle({ path: pathname, title: "Edit plan" });
  }, [pathname, setPageTitle]);

  function content(): ReactElement {
    if (state.status === "loading") return <LoadingCards label="Loading plan…" />;
    if (state.status === "error") return <ErrorBox message={state.message} onRetry={reload} />;
    const plan = state.plans.find((item) => item.id === planId);
    if (!plan) {
      return (
        <p role="alert" className={`py-8 text-center ${GLASS_CARD_CLASS}`}>
          Plan not found
        </p>
      );
    }
    return (
      <PlanForm subdomain={subdomain} plan={plan} defaultCurrency={plan.currency} onSaved={leave} onCancel={leave} />
    );
  }

  return <div className={FORM_PAGE_CLASS}>{content()}</div>;
}

export function NewPlanPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <NewPlan subdomain={subdomain} /> : null;
}

export function EditPlanPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  const planId = parseId(useParams().planId);
  return subdomain ? <EditPlan key={planId} subdomain={subdomain} planId={planId} /> : null;
}
