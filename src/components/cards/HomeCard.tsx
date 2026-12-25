/** The Home card's frame: the card surface around a body that scrolls on its own. */

import type { ReactElement, ReactNode } from "react";

import { CARD_SURFACE_CLASS } from "./cardStyles";

interface HomeCardProps {
  /** The card's scrolling body. */
  children: ReactNode;
}

/**
 * The Home card. It has no header of its own: its title is in the row's top bar (`CardRowHeader`).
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
