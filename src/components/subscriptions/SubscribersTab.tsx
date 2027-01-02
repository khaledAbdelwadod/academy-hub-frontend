/** The Subscriptions page's "Subscribers" section: who is on which plan, who has paid, and the actions on each. */

import { useEffect, useEffectEvent, useState } from "react";
import type { ReactElement } from "react";

import { endSubscription } from "../../api/academySubscriptionApi";
import type { Subscription } from "../../api/subscriptionApi";
import type { PlansState } from "../../hooks/usePlans";
import { subscriberFilter, useSubscriberList } from "../../hooks/useSubscriberList";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { CardList, SearchBox } from "../members";
import { AddButton } from "../ui/AddButton";
import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { CARD_GRID_CLASS } from "../ui/darkStyles";
import { ErrorBox } from "../ui/DarkStatus";
import { SubscriberCard } from "./SubscriberCard";
import { SubscriberFilterBar } from "./SubscriberFilterBar";
import { getListNotice, setListNotice } from "./subscriptionNavigation";

interface SubscribersTabProps {
  subdomain: string;
  /** Archived plans are listed in the filter; only active ones can be assigned. */
  plansState: PlansState;
  /** What is in the search box and the filters, held by the page so that Back brings them back. */
  term: string;
  plan: string;
  status: string;
  onTermChange: (term: string) => void;
  onFiltersChange: (plan: string, status: string) => void;
  /** Fetch the plans again (subscriber counts change when a subscription ends). */
  onPlansChanged: () => void;
  onAssign: () => void;
  onPayments: (subscription: Subscription) => void;
}

function emptyMessage(q: string, filter: string): string {
  return q || filter
    ? "No subscriptions match these filters."
    : "Nobody is subscribed yet - assign a plan to your members.";
}

export function SubscribersTab(props: SubscribersTabProps): ReactElement {
  const { subdomain, plansState, term, plan, status, onPlansChanged } = props;
  const { state, isUpdating, setFilter, loadMore, refresh, retry } = useSubscriberList(
    subdomain,
    term,
    subscriberFilter(plan, status),
  );
  const [notice, setNotice] = useState(getListNotice);
  const [actionError, setActionError] = useState<string | null>(null);
  const plans = plansState.status === "ready" ? plansState.plans : [];
  const hasActivePlan = plans.some((item) => item.is_active);

  // The line is for this one return to the list.
  useEffect(() => setListNotice(null), []);

  function changeFilters(nextPlan: string, nextStatus: string): void {
    props.onFiltersChange(nextPlan, nextStatus);
    setFilter(subscriberFilter(nextPlan, nextStatus));
  }

  // A plan filter brought back by Back may name a plan that is gone: once the plans are here, show all plans.
  const isUnknownPlan =
    plansState.status === "ready" && plan !== "" && !plans.some((item) => String(item.id) === plan);
  const dropUnknownPlan = useEffectEvent(() => changeFilters("", status));
  useEffect(() => {
    if (isUnknownPlan) dropUnknownPlan();
  }, [isUnknownPlan]);

  function handleEnd(subscription: Subscription): void {
    const who = `${subscription.member.first_name} ${subscription.member.last_name}`;
    const planName = subscription.plan?.name ?? "plan";
    if (!window.confirm(`End ${who}'s ${planName} subscription? Their payment history is kept.`)) return;
    setNotice(null);
    setActionError(null);
    endSubscription(subdomain, subscription.id)
      .then(() => {
        refresh();
        onPlansChanged();
      })
      .catch((error: unknown) => {
        const message = toErrorMessage(error, "Could not end that subscription.");
        logger.error("Failed to end subscription", { error: message });
        setActionError(message);
      });
  }

  return (
    <>
      <div className="flex gap-2">
        <SearchBox id="subscriber-search" label="Search members" term={term} onTermChange={props.onTermChange} />
        <AddButton label="Assign members" disabled={!hasActivePlan} onClick={props.onAssign}>
          Assign
        </AddButton>
      </div>
      {plansState.status === "ready" && !hasActivePlan && (
        <p className={`self-end rounded-full px-4 py-2 text-sm text-white ${DARK_GLASS_CLASS}`}>Create a plan first</p>
      )}
      <SubscriberFilterBar plans={plans} plan={plan} status={status} onChange={changeFilters} />

      {notice && (
        <p role="status" className={`rounded-2xl px-4 py-3 text-center text-white ${DARK_GLASS_CLASS}`}>
          {notice}
        </p>
      )}
      {actionError && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {actionError}
        </p>
      )}
      {/* When the list failed too, its own error box stands for both and its "Try again" asks for both. */}
      {plansState.status === "error" && state.status !== "error" && (
        <ErrorBox message={plansState.message} onRetry={onPlansChanged} />
      )}

      <CardList
        state={state}
        isUpdating={isUpdating}
        noun="subscriptions"
        label="Subscribers"
        renderEmpty={emptyMessage}
        gridClassName={CARD_GRID_CLASS}
        placeholderClassName="h-52"
        renderItem={(subscription) => (
          <SubscriberCard
            key={subscription.id}
            subscription={subscription}
            onPayments={props.onPayments}
            onEnd={handleEnd}
          />
        )}
        onLoadMore={loadMore}
        onRetry={() => {
          retry();
          if (plansState.status === "error") onPlansChanged();
        }}
      />
    </>
  );
}
