/** The "Assign members" page: pick a plan, a start date and the members. */

import type { ReactElement } from "react";

import { AssignForm } from "../components/subscriptions/AssignForm";
import { FORM_PAGE_CLASS, GLASS_CARD_CLASS } from "../components/subscriptions/darkStyles";
import { ErrorBox, LoadingCards } from "../components/subscriptions/DarkStatus";
import { setListNotice } from "../components/subscriptions/subscriptionNavigation";
import { useLeaveToList } from "../hooks/useLeaveToList";
import { usePlans } from "../hooks/usePlans";
import { getAcademySubdomain } from "../utils/subdomain";

/** The page for one academy. */
function AssignMembers({ subdomain }: { subdomain: string }): ReactElement {
  const { state, reload } = usePlans(subdomain);
  const leave = useLeaveToList();

  function handleAssigned({ created, skipped }: { created: number; skipped: number }): void {
    const already = skipped > 0 ? ` (${skipped} already on that plan)` : "";
    // Only when this page is still open: after the browser's Back, the line would wait and show up much later.
    // The list is drawn after this function returns, so it still finds the line.
    if (leave()) setListNotice(`Subscribed ${created} member${created === 1 ? "" : "s"}${already}.`);
  }

  function content(): ReactElement {
    if (state.status === "loading") return <LoadingCards label="Loading plans…" />;
    if (state.status === "error") return <ErrorBox message={state.message} onRetry={reload} />;
    const activePlans = state.plans.filter((plan) => plan.is_active);
    if (activePlans.length === 0) return <p className={`py-8 text-center ${GLASS_CARD_CLASS}`}>Create a plan first</p>;
    return <AssignForm subdomain={subdomain} plans={activePlans} onAssigned={handleAssigned} onCancel={leave} />;
  }

  return <div className={FORM_PAGE_CLASS}>{content()}</div>;
}

export function AssignMembersPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <AssignMembers subdomain={subdomain} /> : null;
}
