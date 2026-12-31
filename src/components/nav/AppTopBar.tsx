/** The title bar of the pages the cards open: the standard bar, named after the page. */

import type { ReactElement, ReactNode } from "react";

import { PAGE_CARDS, pageCardIdForPath, subPageTitleForPath } from "../cards/cardCatalog";
import { TitleBar } from "../ui/TitleBar";

interface AppTopBarProps {
  /** The page's address; the title is its own, or the name of the card that opens it. */
  pathname: string;
  /** A title the page gave itself, such as a team's name; it replaces the one found from the address. */
  title?: string | undefined;
  /** Returns to the card row. */
  onBack: () => void;
  /** What sits at the end of the bar: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The top bar of a page. The card row has its own (`CardRowHeader`); both are the standard `TitleBar`.
 *
 * @param props - The page's address and own title, the back action, and the content for the end of the bar.
 * @returns The bar.
 */
export function AppTopBar({ pathname, title, onBack, children }: AppTopBarProps): ReactElement {
  const cardId = pageCardIdForPath(pathname);

  const addressTitle = subPageTitleForPath(pathname) ?? (cardId ? PAGE_CARDS[cardId].label : "");

  return (
    <TitleBar title={title ?? addressTitle} onBack={onBack}>
      {children}
    </TitleBar>
  );
}
