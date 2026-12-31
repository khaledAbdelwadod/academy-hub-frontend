/** Guards /teams and the pages under it so only that academy's active manager or admin can reach them. */

import type { ReactElement } from "react";
import { Navigate } from "react-router-dom";

import { useAcademyMembership } from "../hooks/useAcademyMembership";
import { EditTeamPage, NewTeamPage } from "./TeamFormPage";
import { TeamPage } from "./TeamPage";
import { TeamsPage } from "./TeamsPage";

/** Show the page to the academy's manager and admins; send everyone else to the card row. */
function TeamsGuard({ children }: { children: ReactElement }): ReactElement {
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

export function TeamsRoute(): ReactElement {
  return (
    <TeamsGuard>
      <TeamsPage />
    </TeamsGuard>
  );
}

export function TeamRoute(): ReactElement {
  return (
    <TeamsGuard>
      <TeamPage />
    </TeamsGuard>
  );
}

export function NewTeamRoute(): ReactElement {
  return (
    <TeamsGuard>
      <NewTeamPage />
    </TeamsGuard>
  );
}

export function EditTeamRoute(): ReactElement {
  return (
    <TeamsGuard>
      <EditTeamPage />
    </TeamsGuard>
  );
}
