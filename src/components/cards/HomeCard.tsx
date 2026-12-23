/** The Home card's frame: a fixed header (logo, "Welcome back", title) above a body that scrolls on its own. */

import type { ReactElement, ReactNode } from "react";

import { CARD_SURFACE_CLASS } from "./cardStyles";

interface HomeCardAcademy {
  name: string;
  logo: string | null;
}

interface HomeCardProps {
  /** The large line under "Welcome back": the academy's name, or "Your academies" on www. */
  title: string;
  /** The academy to show a logo for; leave out on www, where the header has no logo. */
  academy?: HomeCardAcademy;
  /** The card's scrolling body. */
  children: ReactNode;
}

/** The academy's logo, or its first letter on a coloured tile when it has none. */
function AcademyLogo({ academy }: { academy: HomeCardAcademy }): ReactElement {
  if (academy.logo) {
    return (
      <img
        src={academy.logo}
        alt=""
        className="size-11 shrink-0 rounded-xl border border-mint bg-white object-contain p-1"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sand to-coral text-lg text-white"
    >
      {academy.name.charAt(0)}
    </span>
  );
}

/**
 * The Home card: header on top, `children` (a scrolling body) below.
 *
 * @param props - The title, the academy (for the logo) and the body.
 * @returns The card.
 */
export function HomeCard({ title, academy, children }: HomeCardProps): ReactElement {
  return (
    <section aria-label="Home" className={CARD_SURFACE_CLASS}>
      <div className="flex shrink-0 items-center gap-3 border-b border-mint/35 px-[18px] py-4">
        {academy && <AcademyLogo academy={academy} />}
        <div className="min-w-0">
          <p className="text-[0.6875rem] uppercase tracking-widest text-pine">Welcome back</p>
          <h2 className="text-xl leading-tight [overflow-wrap:anywhere]">{title}</h2>
        </div>
      </div>
      {children}
    </section>
  );
}
