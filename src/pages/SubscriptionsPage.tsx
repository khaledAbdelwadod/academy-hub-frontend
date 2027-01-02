/** An academy manager/admin's Subscriptions page: design plans, assign them to members, and track who has paid. */

import { useState } from "react";
import type { ReactElement } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import type { Subscription } from "../api/subscriptionApi";
import { pillClassName } from "../components/members/RoleFilter";
import { PAGE_CLASS } from "../components/ui/darkStyles";
import { PlansTab } from "../components/subscriptions/PlansTab";
import { SubscribersTab } from "../components/subscriptions/SubscribersTab";
import {
  ASSIGN_PATH,
  editPlanPath,
  NEW_PLAN_PATH,
  paymentsPagePath,
  readListView,
  rememberSubscription,
} from "../components/subscriptions/subscriptionNavigation";
import type { SubscriptionsTab } from "../components/subscriptions/subscriptionNavigation";
import { usePlans } from "../hooks/usePlans";
import { useAuth } from "../state/AuthContext";
import { FROM_LIST_STATE } from "../utils/linkState";
import { getAcademySubdomain } from "../utils/subdomain";

const TABS: ReadonlyArray<{ id: SubscriptionsTab; label: string }> = [
  { id: "subscribers", label: "Subscribers" },
  { id: "plans", label: "Plans" },
];

/** The page for one academy. */
function Subscriptions({ subdomain }: { subdomain: string }): ReactElement {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { state: plansState, reload: reloadPlans } = usePlans(subdomain);
  const [view, setView] = useState(() => readListView(location.state));
  // Until the manager picks a section: Subscribers, or Plans when there's nothing to assign yet.
  const noPlansYet = plansState.status === "ready" && plansState.plans.length === 0;
  const activeTab = view.tab ?? (noPlansYet ? "plans" : "subscribers");

  /** Remember where the list is on its own history entry, then open the page, so Back returns here. */
  function openPage(path: string): void {
    void navigate(location.pathname, { replace: true, state: { view: { ...view, tab: activeTab } } });
    void navigate(path, { state: FROM_LIST_STATE });
  }

  function openPayments(subscription: Subscription): void {
    if (!user) return;
    rememberSubscription(user.id, subscription);
    openPage(paymentsPagePath(subscription.id));
  }

  return (
    <div className={PAGE_CLASS}>
      <div role="group" aria-label="Subscriptions sections" className="-m-1.5 flex gap-2 overflow-x-auto p-1.5">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={tab.id === activeTab}
            onClick={() => setView((current) => ({ ...current, tab: tab.id }))}
            className={pillClassName(tab.id === activeTab)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "subscribers" ? (
        <SubscribersTab
          subdomain={subdomain}
          plansState={plansState}
          term={view.term}
          plan={view.plan}
          status={view.status}
          onTermChange={(term) => setView((current) => ({ ...current, term }))}
          onFiltersChange={(plan, status) => setView((current) => ({ ...current, plan, status }))}
          onPlansChanged={reloadPlans}
          onAssign={() => openPage(ASSIGN_PATH)}
          onPayments={openPayments}
        />
      ) : (
        <PlansTab
          subdomain={subdomain}
          plansState={plansState}
          onChanged={reloadPlans}
          onNewPlan={() => openPage(NEW_PLAN_PATH)}
          onEditPlan={(planId) => openPage(editPlanPath(planId))}
        />
      )}
    </div>
  );
}

/**
 * The Subscriptions page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function SubscriptionsPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <Subscriptions subdomain={subdomain} /> : null;
}
