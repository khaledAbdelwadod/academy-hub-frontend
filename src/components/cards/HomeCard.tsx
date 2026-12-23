/** The Home card's frame: the card surface around a body that scrolls on its own. */

import type { ReactElement, ReactNode } from "react";

import { CARD_SURFACE_CLASS } from "./cardStyles";

interface HomeCardProps {
  /** The card's scrolling body; it starts with its own heading ("<academy name> News", "Your academies"). */
  children: ReactNode;
}

/**
 * The Home card. It has no header of its own: the academy's logo sits on the video beside the card (see
 * `CardRowTopBar`), and the body begins with its heading.
 *
 * @param props - The body.
 * @returns The card.
 */
export function HomeCard({ children }: HomeCardProps): ReactElement {
  return (
    <section aria-label="Home" className={CARD_SURFACE_CLASS}>
      {children}
    </section>
  );
}
