/** A card that opens one page (Members, Teams, ...): icon, name and a round "go" button. The whole card is one link. */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { ChevronEndIcon } from "../ui/DirectionIcons";
import { PAGE_CARDS } from "./cardCatalog";
import type { PageCardId } from "./cardCatalog";
import { CARD_FOCUS_RING_CLASS, CARD_SURFACE_CLASS } from "./cardStyles";
import { PageCardIcon } from "./pageCardIcons";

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
      className={`${CARD_SURFACE_CLASS} ${CARD_FOCUS_RING_CLASS} items-center p-5 motion-safe:active:scale-[0.98] motion-safe:hover:-translate-y-1`}
    >
      <span className="my-auto flex flex-col items-center gap-4 text-center">
        <span
          aria-hidden="true"
          className="flex size-[92px] items-center justify-center rounded-full bg-mint/15 text-pine min-[900px]:size-28"
        >
          <PageCardIcon id={id} className="size-[46px] min-[900px]:size-14" />
        </span>
        <span className="text-2xl leading-tight [overflow-wrap:anywhere] min-[900px]:text-[1.75rem]">
          {label}
        </span>
      </span>
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-mint text-white"
      >
        <ChevronEndIcon />
      </span>
    </Link>
  );
}
