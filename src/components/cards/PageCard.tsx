/** A card that opens one page (Members, Teams, ...): icon, name and a green "Open" button. The whole card is one link. */

import type { ReactElement } from "react";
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
}

/**
 * A card that opens one page.
 *
 * @param props - Which page card this is.
 * @returns The card as a link.
 */
export function PageCard({ id }: PageCardProps): ReactElement {
  const { label, path } = PAGE_CARDS[id];

  return (
    <Link
      to={path}
      data-card-focus
      className={`${CARD_SURFACE_CLASS} ${CARD_FOCUS_RING_CLASS} ${CARD_PADDING_CLASS} items-center motion-safe:active:scale-[0.98] motion-safe:hover:-translate-y-1`}
    >
      <span className="my-auto flex flex-col items-center gap-4 text-center">
        <span
          aria-hidden="true"
          className="flex size-[92px] items-center justify-center rounded-full border border-white/15 bg-white/10 text-white min-[900px]:size-28"
        >
          <PageCardIcon id={id} className="size-[46px] min-[900px]:size-14" />
        </span>
        <span className="text-2xl font-semibold leading-tight [overflow-wrap:anywhere] min-[900px]:text-[1.75rem]">
          {label}
        </span>
      </span>
      <span className={OPEN_BUTTON_CLASS}>Open</span>
    </Link>
  );
}
