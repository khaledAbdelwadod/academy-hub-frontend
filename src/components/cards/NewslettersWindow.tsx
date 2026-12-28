/** The "Newsletters" window of the card row: write a post here, or open the page with all the posts. */

import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { CARD_POST_BOX_CLASS } from "../newsletter/postBox";
import { PostComposer } from "../newsletter/PostComposer";
import { PAGE_CARDS } from "./cardCatalog";
import { CardScrollRegion } from "./CardScrollRegion";
import { CARD_FOCUS_RING_CLASS, CARD_OPEN_BUTTON_CLASS, CARD_SURFACE_CLASS } from "./cardStyles";

interface NewslettersWindowProps {
  subdomain: string;
  /** Called once a new post exists, so the Home card's news is loaded again. */
  onPosted: () => void;
}

/**
 * The window. Unlike the other page windows it holds a form, so only "Open" is the link.
 *
 * @param props - The academy and what to call after posting.
 * @returns The card.
 */
export function NewslettersWindow({ subdomain, onPosted }: NewslettersWindowProps): ReactElement {
  const { label, path } = PAGE_CARDS.newsletters;

  return (
    <section aria-label={label} className={CARD_SURFACE_CLASS}>
      <CardScrollRegion label={label}>
        <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-4">
          <PostComposer subdomain={subdomain} onPosted={onPosted} className={`w-full ${CARD_POST_BOX_CLASS}`} />
          <Link to={path} className={`${CARD_OPEN_BUTTON_CLASS} ${CARD_FOCUS_RING_CLASS}`}>
            Open<span className="sr-only"> {label}</span>
          </Link>
        </div>
      </CardScrollRegion>
    </section>
  );
}
