/**
 * Layout for signed-in screens: the backdrop (the grass picture on the card row, the login video elsewhere), the
 * top bar (on a page: back arrow and bell; on the card row: the academy's logo and the bell, on the grass beside
 * the cards), alert strip, and the active screen.
 */

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";

import type { AppNotification } from "../api/notificationApi";
import { VideoBackdrop } from "../components/auth/VideoBackdrop";
import { CardRowBackdrop, HOME_PATH } from "../components/cards";
import { AppTopBar } from "../components/nav/AppTopBar";
import { CardRowTopBar } from "../components/nav/CardRowTopBar";
import { NotificationBell } from "../components/nav/NotificationBell";
import { AccountWindows } from "../components/profile/AccountWindows";
import { SubscriptionAlertBanner } from "../components/subscriptions/SubscriptionAlertBanner";
import { useAccountWindow } from "../hooks/useAccountWindow";
import { useAcademyMembership } from "../hooks/useAcademyMembership";
import { useBackToCards } from "../hooks/useBackToCards";
import { useLastPagePath } from "../hooks/useLastPagePath";
import { useMySubscriptions } from "../hooks/useMySubscriptions";
import { useAuth } from "../state/AuthContext";
import { toDateKey } from "../utils/calendarDates";
import { getAcademySubdomain } from "../utils/subdomain";
import type { EventsRouteState } from "./EventsRoute";
import type { HomeRouteState, ShellContext } from "./shellContext";

/**
 * The signed-in layout: backdrop (the grass on the card row, the video on pages), top bar, warning strip, and the
 * routed screen in `<main>`.
 * The top bar follows the screen: a page gets the back arrow, the card row gets the academy's logo, which
 * sits beside the cards with the bell. On www the card row has no top bar, because there is nothing to put in it.
 *
 * @returns The layout, or a redirect to the login page when nobody is signed in.
 */
export function AppShell(): ReactElement {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const membership = useAcademyMembership();
  const subdomain = getAcademySubdomain();
  const accountWindow = useAccountWindow();
  const mainRef = useRef<HTMLElement>(null);
  const isOnPage = location.pathname !== HOME_PATH;
  const goBackToCards = useBackToCards(isOnPage);
  const lastPagePath = useLastPagePath(location.pathname, HOME_PATH);
  const isMember = membership.status === "ready" && membership.membership.is_member;
  // An unpaid platform fee (trial over, nothing paid for today) locks a player out of the academy.
  const isBlocked = isMember && membership.status === "ready" && membership.membership.subscription_blocked;
  const { state: subscriptions } = useMySubscriptions(user && isMember && !isBlocked ? subdomain : null);

  // A page takes keyboard focus when it opens, so Tab starts from the page and not from behind it.
  useEffect(() => {
    if (isOnPage) mainRef.current?.focus({ preventScroll: true });
  }, [isOnPage, location.pathname]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // A blocked player only has the card row (account and Home): every page leads back to it.
  if (isBlocked && isOnPage) {
    return <Navigate to={HOME_PATH} replace />;
  }

  // On an academy address the top bar only makes sense for someone who actually belongs there - hide
  // it for everyone else, including a superadmin (who isn't a member of any academy).
  const showTopBar =
    membership.status === "not-applicable" || (membership.status === "ready" && membership.membership.is_member);
  // The bell shows for academy members who are not blocked.
  const showBell = isMember && !isBlocked && subdomain !== null;

  /** Opening a notification lands on that event's day in the calendar, with the event open. */
  function handleOpenNotification(notification: AppNotification): void {
    const target: EventsRouteState = { day: toDateKey(new Date(notification.event_start)) };
    if (notification.event !== null) target.eventId = notification.event;
    // From a page the Events page takes that page's place, so Back still leads to the card row.
    navigate("/events", { state: target, replace: isOnPage });
  }

  /** The warning strip's "View": slide the row to Home, where "Your subscriptions" comes first. */
  function handleViewSubscriptions(): void {
    const state: HomeRouteState = { showSubscriptions: true };
    navigate(HOME_PATH, { state, replace: true });
  }

  const bell =
    showBell && subdomain ? (
      <NotificationBell
        subdomain={subdomain}
        onOpenNotification={handleOpenNotification}
        tone={isOnPage ? "light" : "dark"}
      />
    ) : null;
  // The card row shows the academy's logo at its top start. Only an academy member has one (not www, not a
  // non-member), and only the card row shows it.
  const cardRowAcademy =
    isMember && membership.status === "ready"
      ? { name: membership.membership.academy_name, logo: membership.membership.academy_logo }
      : null;

  const alerts = subscriptions.status === "ready" ? subscriptions.data.subscriptions.filter((item) => item.is_alert) : [];
  const shellContext: ShellContext = { membership, lastPagePath, onOpenAccountWindow: accountWindow.open };

  // The card row has the grass picture as its background and loads no video (decisions 0023 and 0024). Every
  // other signed-in screen keeps the login video behind it - the academy's own video on its subdomain, the
  // generic pool on www - because the translucent white panels of the pages (and of the non-member screen,
  // which is also at the card row's address) are made for a video behind them.
  const isNonMemberScreen = membership.status === "ready" && !isMember;
  const hasVideoBackdrop = isOnPage || isNonMemberScreen;
  const academyVideo = membership.status === "ready" ? membership.membership.academy_login_background_video : null;

  return (
    <div className="relative flex h-dvh flex-col overflow-hidden">
      {hasVideoBackdrop ? (
        <VideoBackdrop sources={academyVideo ? [academyVideo] : undefined} />
      ) : (
        <CardRowBackdrop />
      )}

      {/* While an account window is open, everything behind it is inert: no focus, no clicks. */}
      <div inert={accountWindow.name !== null} className="flex min-h-0 flex-1 flex-col">
        {showTopBar && isOnPage && <AppTopBar onBack={goBackToCards}>{bell}</AppTopBar>}
        {showTopBar && alerts.length > 0 && (
          <SubscriptionAlertBanner
            alerts={alerts}
            onView={handleViewSubscriptions}
            isOnCardRow={!hasVideoBackdrop}
          />
        )}

        {/* The screen area. The card row's strip (logo and bell) lies over the grass beside the cards, at
            the top of this box (below the warning strip), so it moves with the cards; from `card-wide` it
            is placed against the whole screen instead, so the box is then not positioned. */}
        <div className="relative flex min-h-0 flex-1 flex-col card-wide:static">
          {!isOnPage && cardRowAcademy && <CardRowTopBar academy={cardRowAcademy}>{bell}</CardRowTopBar>}

          {/* The screens get the exact remaining viewport height here, so a page like Users can size its
              table to fill it and scroll internally instead of growing the whole document taller. */}
          <main ref={mainRef} tabIndex={-1} className="min-h-0 flex-1 overflow-y-auto outline-none">
            <Outlet context={shellContext} />
          </main>
        </div>
      </div>

      <AccountWindows name={accountWindow.name} onClose={accountWindow.close} />
    </div>
  );
}
