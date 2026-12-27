/** A card that opens one page (Members, Teams, ...): an icon or its own content, and a green "Open" button. The whole card is one link. */

import type { ReactElement, ReactNode } from "react";
import { Link } from "react-router-dom";

import { PAGE_CARDS } from "./cardCatalog";
import type { PageCardId } from "./cardCatalog";
import { CARD_FOCUS_RING_CLASS, CARD_PADDING_CLASS, CARD_SURFACE_CLASS } from "./cardStyles";
import { PageCardIcon } from "./pageCardIcons";

/**
 * The green pill at the bottom of the card: the one place `mint` is used on a page card. It only looks like a
 * button: the whole card is the link, and the word "Open" is part of that link's name. The text is 20 px bold,
 * which counts as large text, so white on `mint` (about 3.2:1) meets the 3:1 that large text needs.
 */
const OPEN_BUTTON_CLASS =
  "flex h-11 shrink-0 items-center justify-center rounded-full bg-mint px-8 text-xl font-bold text-white";

interface PageCardProps {
  id: PageCardId;
  /** Shown instead of the icon, above the button. It sits inside the link, so it must hold no controls. */
  children?: ReactNode;
}

/**
 * A card that opens one page. The page's name is shown by the row's top bar, so on the card it is only
 * part of the link's accessible name.
 *
 * @param props - Which page card this is, and its own content if the icon is not wanted.
 * @returns The card as a link.
 */
export function PageCard({ id, children }: PageCardProps): ReactElement {
  const { label, path } = PAGE_CARDS[id];

  return (
    <Link
      to={path}
      data-card-focus
      className={`${CARD_SURFACE_CLASS} ${CARD_FOCUS_RING_CLASS} ${CARD_PADDING_CLASS} items-center motion-safe:active:scale-[0.98] motion-safe:hover:-translate-y-1`}
    >
      <span className="sr-only">{label} </span>
      {children || (
        <span
          aria-hidden="true"
          className="my-auto flex size-[92px] shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white min-[900px]:size-28"
        >
          <PageCardIcon id={id} className="size-[46px] min-[900px]:size-14" />
        </span>
      )}
      <span className={OPEN_BUTTON_CLASS}>Open</span>
    </Link>
  );
}
