/**
 * A non-member's academy page as a card row, like the member app's: the account card, then News (in view
 * first), Academy info and Join request. The rail carries the academy's logo; there is no bell.
 */

import { useState } from "react";
import type { ReactElement } from "react";

import type { AcademyAbout } from "../../api/directoryApi";
import { useAuth } from "../../state/AuthContext";
import { accountRowCard } from "../cards/accountRowCard";
import { CardRow } from "../cards/CardRow";
import type { RowCard } from "../cards/CardRow";
import { HomeIcon, InfoIcon, JoinIcon } from "../cards/pageCardIcons";
import { useAccountSettingsView } from "../profile/useAccountSettingsView";
import { InfoWindow, JoinWindow, NewsWindow } from "./AcademyWindows";

const RAIL_ICON_CLASS = "size-5 shrink-0";
const ACCOUNT_CARD_INDEX = 0;
const NEWS_CARD_INDEX = 1;

interface AcademyRowProps {
  academy: AcademyAbout;
  /** Fetch the academy again, to learn how the person stands now. */
  onReload: () => void;
  onBack: (() => void) | undefined;
  isOwnAddress: boolean;
}

/**
 * The row.
 *
 * @param props - The academy, how to reload it, the Back action if any, and whether this is its own address.
 * @returns The row, or nothing when nobody is signed in.
 */
export function AcademyRow({ academy, onReload, onBack, isOwnAddress }: AcademyRowProps): ReactElement | null {
  const { user } = useAuth();
  const accountView = useAccountSettingsView();
  // Set on Accept, without fetching again, so that the "You joined" line stays.
  const [hasJoined, setHasJoined] = useState(false);
  if (!user) return null;

  const isMember = academy.viewer.status === "member" || hasJoined;
  const cards: RowCard[] = [
    accountRowCard(user, [], accountView, RAIL_ICON_CLASS),
    {
      id: "news",
      label: "News",
      title: `${academy.name} News`,
      icon: <HomeIcon className={RAIL_ICON_CLASS} />,
      content: <NewsWindow academy={academy} isMember={isMember} />,
    },
    {
      id: "info",
      label: "Academy info",
      title: "Academy info",
      icon: <InfoIcon className={RAIL_ICON_CLASS} />,
      content: <InfoWindow academy={academy} isOwnAddress={isOwnAddress} />,
    },
    {
      id: "join",
      label: "Join request",
      title: "Join request",
      icon: <JoinIcon className={RAIL_ICON_CLASS} />,
      content: <JoinWindow academy={academy} onReload={onReload} onJoined={() => setHasJoined(true)} />,
    },
  ];

  return (
    <CardRow
      cards={cards}
      // The history can bring the Account forms back; the row is then held on their card.
      initialIndex={accountView.panel === null ? NEWS_CARD_INDEX : ACCOUNT_CARD_INDEX}
      focusStartCard={false}
      slideTo={null}
      academy={{ name: academy.name, logo: academy.logo }}
      bell={null}
      onBack={onBack}
    />
  );
}
