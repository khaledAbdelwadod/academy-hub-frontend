/** Guards /subscriptions and the pages under it so only that academy's active manager or admin can reach them. */

import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";

import { useAcademyMembership } from "../hooks/useAcademyMembership";
import { AssignMembersPage } from "./AssignMembersPage";
import { PaymentsPage } from "./PaymentsPage";
import { EditPlanPage, NewPlanPage } from "./PlanFormPage";
import { SubscriptionsPage } from "./SubscriptionsPage";

/** Show the page to the academy's manager and admins; send everyone else to the card row. */
function SubscriptionsGuard({ children }: { children: ReactElement }): ReactElement {
  const membership = useAcademyMembership();

  if (membership.status === "loading" || membership.status === "not-applicable") {
    return <div className="min-h-full" />;
  }

  if (membership.status === "error") {
    return <Navigate to="/myaccount/home" replace />;
  }

  const { roles } = membership.membership;
  if (!roles.includes("manager") && !roles.includes("admin")) {
    return <Navigate to="/myaccount/home" replace />;
  }

  return children;
}

export function SubscriptionsRoute(): ReactElement {
  return (
    <SubscriptionsGuard>
      <SubscriptionsPage />
    </SubscriptionsGuard>
  );
}

export function NewPlanRoute(): ReactElement {
  return (
    <SubscriptionsGuard>
      <NewPlanPage />
    </SubscriptionsGuard>
  );
}

export function EditPlanRoute(): ReactElement {
  return (
    <SubscriptionsGuard>
      <EditPlanPage />
    </SubscriptionsGuard>
  );
}

export function AssignMembersRoute(): ReactElement {
  return (
    <SubscriptionsGuard>
      <AssignMembersPage />
    </SubscriptionsGuard>
  );
}

export function PaymentsRoute(): ReactElement {
  return (
    <SubscriptionsGuard>
      <PaymentsPage />
    </SubscriptionsGuard>
  );
}
