import type { ReactElement } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";

import { AcademiesRoute } from "./pages/AcademiesRoute";
import { AcademyAboutRoute } from "./pages/AcademyAboutRoute";
import { AcademyDirectoryRoute } from "./pages/AcademyDirectoryRoute";
import { AcademyMembersRoute } from "./pages/AcademyMembersRoute";
import { AcademyProfileRoute } from "./pages/AcademyProfileRoute";
import { AddMemberRoute } from "./pages/AddMemberRoute";
import { AppShell } from "./pages/AppShell";
import { EditEventRoute, EventRoute, EventsRoute, NewEventRoute } from "./pages/EventsRoute";
import { FeesRoute } from "./pages/FeesRoute";
import { HomePage } from "./pages/HomePage";
import { LoginPage } from "./pages/LoginPage";
import { MembershipRequestsRoute } from "./pages/MembershipRequestsRoute";
import { MembershipsRoute } from "./pages/MembershipsRoute";
import { NewslettersRoute } from "./pages/NewslettersRoute";
import {
  AssignMembersRoute,
  EditPlanRoute,
  NewPlanRoute,
  PaymentsRoute,
  SubscriptionsRoute,
} from "./pages/SubscriptionsRoute";
import { EditTeamRoute, NewTeamRoute, TeamRoute, TeamsRoute } from "./pages/TeamsRoute";
import { UsersRoute } from "./pages/UsersRoute";
import { AuthProvider, useAuth } from "./state/AuthContext";
import { returnPathFrom } from "./utils/returnPath";

/** The sign-in page. Once somebody is signed in it opens the page they first asked for, else the card row. */
function LoginRoute(): ReactElement {
  const { user } = useAuth();
  const { state } = useLocation();
  return user ? <Navigate to={returnPathFrom(state)} replace /> : <LoginPage />;
}

function AppRoutes(): ReactElement {
  const { sessionChecked, user } = useAuth();

  if (!sessionChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ground">
        <p className="text-ink/60">Loading…</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginRoute />} />
      <Route element={<AppShell />}>
        <Route path="/myaccount/home" element={<HomePage />} />
        <Route path="/users" element={<UsersRoute />} />
        <Route path="/academies" element={<AcademiesRoute />} />
        <Route path="/academy-directory" element={<AcademyDirectoryRoute />} />
        <Route path="/academy-directory/:subdomain" element={<AcademyAboutRoute />} />
        <Route path="/memberships" element={<MembershipsRoute />} />
        <Route path="/fees" element={<FeesRoute />} />
        <Route path="/academy-profile" element={<AcademyProfileRoute />} />
        <Route path="/academy-members" element={<AcademyMembersRoute />} />
        <Route path="/academy-members/add" element={<AddMemberRoute />} />
        <Route path="/membership-requests" element={<MembershipRequestsRoute />} />
        <Route path="/newsletters" element={<NewslettersRoute />} />
        <Route path="/teams" element={<TeamsRoute />} />
        <Route path="/teams/new" element={<NewTeamRoute />} />
        <Route path="/teams/:teamId" element={<TeamRoute />} />
        <Route path="/teams/:teamId/edit" element={<EditTeamRoute />} />
        <Route path="/subscriptions" element={<SubscriptionsRoute />} />
        <Route path="/subscriptions/plans/new" element={<NewPlanRoute />} />
        <Route path="/subscriptions/plans/:planId/edit" element={<EditPlanRoute />} />
        <Route path="/subscriptions/assign" element={<AssignMembersRoute />} />
        <Route path="/subscriptions/:subscriptionId/payments" element={<PaymentsRoute />} />
        <Route path="/events" element={<EventsRoute />} />
        <Route path="/events/new" element={<NewEventRoute />} />
        <Route path="/events/:eventId" element={<EventRoute />} />
        <Route path="/events/:eventId/edit" element={<EditEventRoute />} />
      </Route>
      <Route path="*" element={<Navigate to={user ? "/myaccount/home" : "/login"} replace />} />
    </Routes>
  );
}

export function App(): ReactElement {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
