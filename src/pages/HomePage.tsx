/**
 * The signed-in landing screen at /myaccount/home: the row of cards (account, Home, and one per page).
 *
 * On www the Home card lists the user's academies. On an academy address it shows that academy's news
 * for an active member (and the payment notice for a blocked player). A non-member gets no row at all:
 * the academy's own join-request form if its manager has configured one, otherwise the "contact the
 * academy" card.
 */

import type { ReactElement } from "react";
import { useLocation } from "react-router-dom";

import { NavCardRow } from "../components/cards";
import { NotAMemberGate } from "../components/home/NotAMemberGate";
import { getAcademySubdomain } from "../utils/subdomain";
import { useShellContext, wantsSubscriptions } from "./shellContext";

/**
 * The screen at /myaccount/home.
 *
 * @returns The card row, or the non-member screen, or a loading/error placeholder.
 */
export function HomePage(): ReactElement {
  const { membership, lastPagePath, onOpenAccountWindow, cardRowAcademy, cardRowBell } = useShellContext();
  const location = useLocation();
  const subdomain = getAcademySubdomain();
  // A new location key means "View" was pressed again, even when the row is already showing.
  const showSubscriptionsToken = wantsSubscriptions(location.state) ? location.key : null;

  if (!subdomain) {
    return (
      <NavCardRow
        scope={{ kind: "www" }}
        returnPath={lastPagePath}
        showSubscriptionsToken={null}
        onOpenAccountWindow={onOpenAccountWindow}
        academy={cardRowAcademy}
        bell={cardRowBell}
      />
    );
  }

  if (membership.status === "not-applicable" || membership.status === "loading") {
    return <div className="min-h-full" />;
  }

  if (membership.status === "error") {
    return (
      <div className="flex min-h-full items-center justify-center px-4">
        <p className="text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]">Could not load this page.</p>
      </div>
    );
  }

  if (!membership.membership.is_member) {
    return (
      <NotAMemberGate
        subdomain={subdomain}
        academyName={membership.membership.academy_name}
        academyLogo={membership.membership.academy_logo}
        contactPhone={membership.membership.academy_contact_phone}
      />
    );
  }

  return (
    <NavCardRow
      scope={{ kind: "academy", subdomain, membership: membership.membership }}
      returnPath={lastPagePath}
      showSubscriptionsToken={showSubscriptionsToken}
      onOpenAccountWindow={onOpenAccountWindow}
      academy={cardRowAcademy}
      bell={cardRowBell}
    />
  );
}
