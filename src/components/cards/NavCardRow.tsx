/** The card row after login: the account card, the Home card, then one card per page the user may open. */

import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import type { AuthUser } from "../../api/authApi";
import type { MyMembership } from "../../api/membershipApi";
import { useAuth } from "../../state/AuthContext";
import { DirectoryWindow } from "../directory";
import { useAccountSettingsView } from "../profile/useAccountSettingsView";
import type { AccountSettingsViewControls } from "../profile/useAccountSettingsView";
import { AcademyHomeBody } from "./AcademyHomeBody";
import { accountRowCard } from "./accountRowCard";
import { BlockedHomeBody } from "./BlockedHomeBody";
import { PAGE_CARDS, listPageCardIds, pageCardIdForPath } from "./cardCatalog";
import type { PageCardId } from "./cardCatalog";
import { CardRow } from "./CardRow";
import type { RowCard } from "./CardRow";
import { HomeCard } from "./HomeCard";
import { MemberCountBoxes } from "./MemberCountBoxes";
import { NewslettersWindow } from "./NewslettersWindow";
import { PageCard } from "./PageCard";
import { HomeIcon, PageCardIcon } from "./pageCardIcons";
import { PendingRequestsBox } from "./PendingRequestsBox";
import { ProfileCountBoxes } from "./ProfileCountBoxes";
import type { RailAcademy } from "./railTypes";
import { SubscriptionCountBoxes } from "./SubscriptionCountBoxes";
import { TeamCountBox } from "./TeamCountBox";
import { UpcomingEventList } from "./UpcomingEventList";
import { WwwHomeBody } from "./WwwHomeBody";

/** Where the row is shown: on www, or on one academy's address as a member. */
export type NavCardScope =
  { kind: "www" } | { kind: "academy"; subdomain: string; membership: MyMembership };

/** Size of a window's icon in the rail and the sidebar. */
const RAIL_ICON_CLASS = "size-5 shrink-0";

/** Position of the account card in the row. */
const ACCOUNT_CARD_INDEX = 0;

/** Position of the Home card in the row: the account card comes first. */
const HOME_CARD_INDEX = 1;

interface HomeCardForScopeProps {
  scope: NavCardScope;
  userId: number;
  showSubscriptionsToken: string | null;
  newsVersion: number;
}

/** The Home card for the user's situation: the academy list on www, the payment notice for a blocked player, or the news. */
function HomeCardForScope({
  scope,
  userId,
  showSubscriptionsToken,
  newsVersion,
}: HomeCardForScopeProps): ReactElement {
  if (scope.kind === "www") {
    return (
      <HomeCard>
        <WwwHomeBody />
      </HomeCard>
    );
  }

  const { subdomain, membership } = scope;
  return (
    <HomeCard>
      {membership.subscription_blocked ? (
        <BlockedHomeBody
          subdomain={subdomain}
          academyName={membership.academy_name}
          reason={membership.subscription_block_reason}
        />
      ) : (
        <AcademyHomeBody
          subdomain={subdomain}
          academyName={membership.academy_name}
          currentUserId={userId}
          isManager={membership.roles.includes("manager")}
          canSetAudience={membership.roles.includes("manager") || membership.roles.includes("admin")}
          newsVersion={newsVersion}
          revealSubscriptionsToken={showSubscriptionsToken}
        />
      )}
    </HomeCard>
  );
}

interface BuildCardsInput {
  user: AuthUser;
  scope: NavCardScope;
  showSubscriptionsToken: string | null;
  accountView: AccountSettingsViewControls;
  /** Counts the posts published from the Newsletters window, so the Home card loads its news again. */
  newsVersion: number;
  onPosted: () => void;
}

/**
 * The Home window's title: the academy's news, or the list of academies on www. A blocked player has no
 * news, only the payment notice, so the title is then the academy's name.
 */
function homeTitle(scope: NavCardScope): string {
  if (scope.kind === "www") return "Your academies";
  const { academy_name: name, subscription_blocked: isBlocked } = scope.membership;
  return isBlocked ? name : `${name} News`;
}

/**
 * A page card's content: the academies list, the Newsletters window with its composer, or the card that only
 * opens the page.
 */
function pageWindow(id: PageCardId, scope: NavCardScope, onPosted: () => void): ReactElement {
  if (id === "directory") return <DirectoryWindow />;
  if (id === "newsletters" && scope.kind === "academy") {
    return <NewslettersWindow subdomain={scope.subdomain} onPosted={onPosted} />;
  }
  return (
    <PageCard id={id}>
      {id === "members" && scope.kind === "academy" && <MemberCountBoxes subdomain={scope.subdomain} />}
      {id === "membership-requests" && scope.kind === "academy" && (
        <PendingRequestsBox subdomain={scope.subdomain} />
      )}
      {id === "teams" && scope.kind === "academy" && <TeamCountBox subdomain={scope.subdomain} />}
      {id === "subscriptions" && scope.kind === "academy" && <SubscriptionCountBoxes subdomain={scope.subdomain} />}
      {id === "events" && scope.kind === "academy" && <UpcomingEventList subdomain={scope.subdomain} />}
      {id === "academy-profile" && scope.kind === "academy" && <ProfileCountBoxes subdomain={scope.subdomain} />}
    </PageCard>
  );
}

/** The cards in display order: account, Home, then the page cards this user may open. */
function buildCards(input: BuildCardsInput): RowCard[] {
  const { user, scope, showSubscriptionsToken, accountView, newsVersion, onPosted } = input;
  const roles = scope.kind === "academy" ? scope.membership.roles : [];
  const isBlocked = scope.kind === "academy" && scope.membership.subscription_blocked;
  const pageCardIds = listPageCardIds({
    roles,
    isSuperuser: user.is_superuser,
    isBlocked,
    isMainSite: scope.kind === "www",
  });

  return [
    accountRowCard(user, roles, accountView, RAIL_ICON_CLASS),
    {
      id: "home",
      label: "Home",
      title: homeTitle(scope),
      icon: <HomeIcon className={RAIL_ICON_CLASS} />,
      content: (
        <HomeCardForScope
          scope={scope}
          userId={user.id}
          showSubscriptionsToken={showSubscriptionsToken}
          newsVersion={newsVersion}
        />
      ),
    },
    ...pageCardIds.map((id) => ({
      id,
      label: PAGE_CARDS[id].label,
      title: PAGE_CARDS[id].label,
      icon: <PageCardIcon id={id} className={RAIL_ICON_CLASS} />,
      content: pageWindow(id, scope, onPosted),
    })),
  ];
}

interface NavCardRowProps {
  scope: NavCardScope;
  /** The page the user has just come back from, if any: the row opens on that page's card. */
  returnPath: string | null;
  /** Changes when the warning strip's "View" is pressed; the row then slides to Home. Null otherwise. */
  showSubscriptionsToken: string | null;
  /** The academy whose logo heads the rail; null on www. */
  academy: RailAcademy | null;
  /** The notification bell for the top bar, or null when there is none. */
  bell: ReactNode;
}

/**
 * Build the cards for the signed-in user and show them as a row.
 *
 * @param props - Where the row is shown, the page just left, the "View" token, the logo
 * and the bell.
 * @returns The row, or nothing when nobody is signed in.
 */
export function NavCardRow({
  scope,
  returnPath,
  showSubscriptionsToken,
  academy,
  bell,
}: NavCardRowProps): ReactElement | null {
  const { user } = useAuth();
  // Held here, not in the Account card: the row's top bar shows the settings view's Back button.
  const accountView = useAccountSettingsView();
  const [newsVersion, setNewsVersion] = useState(0);
  if (!user) return null;

  const cards = buildCards({
    user,
    scope,
    showSubscriptionsToken,
    accountView,
    newsVersion,
    onPosted: () => setNewsVersion((version) => version + 1),
  });

  // Open on Home; after a page, on that page's card; "View" on the strip always means Home. Coming back to
  // the Account forms (the history brings them back) opens on their card, where the row is locked.
  const returnedCardId = pageCardIdForPath(returnPath);
  const returnedIndex = returnedCardId ? cards.findIndex((card) => card.id === returnedCardId) : -1;
  const hasReturned = showSubscriptionsToken === null && returnedIndex !== -1;
  const pageIndex = hasReturned ? returnedIndex : HOME_CARD_INDEX;
  const initialIndex = accountView.panel === null ? pageIndex : ACCOUNT_CARD_INDEX;
  const slideTo =
    showSubscriptionsToken === null
      ? null
      : { index: HOME_CARD_INDEX, token: showSubscriptionsToken };

  return (
    <CardRow
      cards={cards}
      initialIndex={initialIndex}
      focusStartCard={hasReturned}
      slideTo={slideTo}
      academy={academy}
      bell={bell}
    />
  );
}
