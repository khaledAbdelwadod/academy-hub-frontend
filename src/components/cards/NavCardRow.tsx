/** The card row after login: the account card, the Home card, then one card per page the user may open. */

import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import type { MyMembership } from "../../api/membershipApi";
import { useAuth } from "../../state/AuthContext";
import type { AccountWindowName } from "../profile/AccountWindows";
import { AcademyHomeBody } from "./AcademyHomeBody";
import { AccountCard } from "./AccountCard";
import { BlockedHomeBody } from "./BlockedHomeBody";
import { PAGE_CARDS, listPageCardIds, pageCardIdForPath } from "./cardCatalog";
import { CardRow } from "./CardRow";
import type { RowCard } from "./CardRow";
import { HomeCard } from "./HomeCard";
import { PageCard } from "./PageCard";
import { WwwHomeBody } from "./WwwHomeBody";

/** Where the row is shown: on www, or on one academy's address as a member. */
export type NavCardScope =
  { kind: "www" } | { kind: "academy"; subdomain: string; membership: MyMembership };

/** Position of the Home card in the row: the account card comes first. */
const HOME_CARD_INDEX = 1;

interface HomeCardForScopeProps {
  scope: NavCardScope;
  userId: number;
  showSubscriptionsToken: string | null;
}

/** The Home card for the user's situation: the academy list on www, the payment notice for a blocked player, or the news. */
function HomeCardForScope({
  scope,
  userId,
  showSubscriptionsToken,
}: HomeCardForScopeProps): ReactElement {
  if (scope.kind === "www") {
    return (
      <HomeCard title="Your academies">
        <WwwHomeBody />
      </HomeCard>
    );
  }

  const { subdomain, membership } = scope;
  const academy = { name: membership.academy_name, logo: membership.academy_logo };
  return (
    <HomeCard title={membership.academy_name} academy={academy}>
      {membership.subscription_blocked ? (
        <BlockedHomeBody
          subdomain={subdomain}
          academyName={membership.academy_name}
          reason={membership.subscription_block_reason}
        />
      ) : (
        <AcademyHomeBody
          subdomain={subdomain}
          currentUserId={userId}
          isManager={membership.roles.includes("manager")}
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
  onOpenAccountWindow: (name: AccountWindowName, opener: HTMLElement) => void;
}

/** The cards in display order: account, Home, then the page cards this user may open. */
function buildCards({
  user,
  scope,
  showSubscriptionsToken,
  onOpenAccountWindow,
}: BuildCardsInput): RowCard[] {
  const roles = scope.kind === "academy" ? scope.membership.roles : [];
  const isBlocked = scope.kind === "academy" && scope.membership.subscription_blocked;
  const pageCardIds = listPageCardIds({ roles, isSuperuser: user.is_superuser, isBlocked });

  return [
    {
      id: "account",
      label: "Account",
      content: <AccountCard user={user} roles={roles} onOpenWindow={onOpenAccountWindow} />,
    },
    {
      id: "home",
      label: "Home",
      content: (
        <HomeCardForScope
          scope={scope}
          userId={user.id}
          showSubscriptionsToken={showSubscriptionsToken}
        />
      ),
    },
    ...pageCardIds.map((id) => ({
      id,
      label: PAGE_CARDS[id].label,
      content: <PageCard id={id} />,
    })),
  ];
}

interface NavCardRowProps {
  scope: NavCardScope;
  /** The page the user has just come back from, if any: the row opens on that page's card. */
  returnPath: string | null;
  /** Changes when the warning strip's "View" is pressed; the row then slides to Home. Null otherwise. */
  showSubscriptionsToken: string | null;
  onOpenAccountWindow: (name: AccountWindowName, opener: HTMLElement) => void;
}

/**
 * Build the cards for the signed-in user and show them as a row.
 *
 * @param props - Where the row is shown, the page just left, the "View" token and the window opener.
 * @returns The row, or nothing when nobody is signed in.
 */
export function NavCardRow({
  scope,
  returnPath,
  showSubscriptionsToken,
  onOpenAccountWindow,
}: NavCardRowProps): ReactElement | null {
  const { user } = useAuth();
  if (!user) return null;

  const cards = buildCards({ user, scope, showSubscriptionsToken, onOpenAccountWindow });

  // Open on Home; after a page, on that page's card; "View" on the strip always means Home.
  const returnedCardId = pageCardIdForPath(returnPath);
  const returnedIndex = returnedCardId ? cards.findIndex((card) => card.id === returnedCardId) : -1;
  const hasReturned = showSubscriptionsToken === null && returnedIndex !== -1;
  const slideTo =
    showSubscriptionsToken === null
      ? null
      : { index: HOME_CARD_INDEX, token: showSubscriptionsToken };

  return (
    <CardRow
      cards={cards}
      initialIndex={hasReturned ? returnedIndex : HOME_CARD_INDEX}
      focusStartCard={hasReturned}
      slideTo={slideTo}
    />
  );
}
