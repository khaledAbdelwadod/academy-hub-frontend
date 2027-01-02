/** One subscription's Payments page: who it is, the record form, and the history. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";
import { useLocation, useParams } from "react-router-dom";

import { subscriptionPaymentsPath } from "../api/academySubscriptionApi";
import type { Subscription } from "../api/subscriptionApi";
import { GLASS_CARD_CLASS, PAGE_CLASS } from "../components/ui/darkStyles";
import { PaymentHistoryPanel, RecordPaymentPanel } from "../components/subscriptions/PaymentPanels";
import { recallSubscription, rememberSubscription } from "../components/subscriptions/subscriptionNavigation";
import { SubscriptionStatusBadge } from "../components/subscriptions/SubscriptionStatusBadge";
import { DARK_MUTED_TEXT_CLASS } from "../components/ui/darkGlass";
import { useLeaveToList } from "../hooks/useLeaveToList";
import { usePayments } from "../hooks/usePayments";
import { useAuth } from "../state/AuthContext";
import { parseId } from "../utils/linkState";
import { getAcademySubdomain } from "../utils/subdomain";
import { describeBilling, describeStatus, formatMoney, subscriptionTitle } from "../utils/subscriptionFormat";
import { useShellContext } from "./shellContext";

interface PaymentsProps {
  subdomain: string;
  userId: number;
  subscription: Subscription;
}

/** The page for a subscription the list handed over. */
function Payments({ subdomain, userId, subscription }: PaymentsProps): ReactElement {
  const form = usePayments(subscription, subscriptionPaymentsPath(subdomain, subscription.id), (updated) =>
    rememberSubscription(userId, updated),
  );
  const { current } = form;

  return (
    <div className={PAGE_CLASS}>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-4">
          <section className={`flex flex-col gap-1 ${GLASS_CARD_CLASS}`}>
            <div className="flex items-start justify-between gap-3">
              <h2 className="min-w-0 text-lg font-bold [overflow-wrap:anywhere]">
                <bdi>
                  {current.member.first_name} {current.member.last_name}
                </bdi>
              </h2>
              <SubscriptionStatusBadge status={current.status} tone="dark" />
            </div>
            <p className={`[overflow-wrap:anywhere] ${DARK_MUTED_TEXT_CLASS}`}>
              <bdi>{subscriptionTitle(current)}</bdi> · {describeBilling(current)}
              {current.price !== null && ` · ${formatMoney(current.price, current.currency)}`}
            </p>
            <p>{describeStatus(current)}</p>
          </section>
          <RecordPaymentPanel form={form} />
        </div>
        <PaymentHistoryPanel form={form} />
      </div>
    </div>
  );
}

/** Without the subscription (after a reload, or a typed address) there is nothing to show: back to the list. */
function BackToList(): null {
  const leave = useLeaveToList();
  const hasLeft = useRef(false);

  useEffect(() => {
    // Once: React runs effects twice in development, and two steps back would pass the list.
    if (hasLeft.current) return;
    hasLeft.current = true;
    leave();
  }, [leave]);

  return null;
}

/** The subscription is looked up once, so the page keeps it while it is open. */
function OpenedPayments({
  subdomain,
  subscriptionId,
}: {
  subdomain: string;
  subscriptionId: number | null;
}): ReactElement {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const { setPageTitle } = useShellContext();
  const [subscription] = useState(() =>
    user && subscriptionId !== null ? recallSubscription(user.id, subscriptionId) : null,
  );

  useEffect(() => {
    setPageTitle({ path: pathname, title: "Payments" });
  }, [pathname, setPageTitle]);

  if (!user || !subscription) return <BackToList />;
  return <Payments subdomain={subdomain} userId={user.id} subscription={subscription} />;
}

export function PaymentsPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  const subscriptionId = parseId(useParams().subscriptionId);
  return subdomain ? (
    <OpenedPayments key={subscriptionId} subdomain={subdomain} subscriptionId={subscriptionId} />
  ) : null;
}
