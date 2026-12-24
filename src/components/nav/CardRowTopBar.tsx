/** The card row's top strip: the academy's logo at the start, the bell at the end, on the grass beside the cards. */

import type { ReactElement, ReactNode } from "react";

import { DARK_GLASS_CLASS } from "../ui/darkGlass";

/** The academy shown at the top start of the card row. */
interface TopBarAcademy {
  name: string;
  logo: string | null;
}

/**
 * The strip's layout (decision 0020; the `card-wide` size is defined in `index.css`). The strip is always
 * laid over the card row, never in the page flow, and it ignores the pointer (the logo is not a control, and
 * the bell turns the pointer back on), so the top edge of the card in focus stays clickable. The logo (top
 * start) and the bell (top end) sit in the free space on the grass beside the card in focus, never over it:
 * the card is `--card-w` wide and centred, so each side has (100vw - --card-w) / 2 free (10vw: 36 px at 360 px).
 * Each sits on a small dark glass circle (decision 0024), so it stays readable on the grass.
 *
 * - Below `card-wide` (a phone, a tablet): the logo and the bell's round button are 32 px (the bell reads
 *   `--round-button-size`, see `roundIconButton.ts`), 4 px under the top of the box that holds the strip.
 *   That box is the card row's own (`AppShell` makes it `relative`), so a warning strip above it moves the
 *   cards and this strip together. The side cards start 16 px + 7.5 % of the card's height down in that box,
 *   below the logo and the bell. Each is 12 px from the screen edge, or centred in the free space when that is
 *   narrower: the padding is half of what the free space leaves after the 32 px.
 * - From `card-wide`: across the whole top of the screen (the box is then not positioned), in a 56 px band,
 *   with the logo at 36 px and the bell at 44 px. The free space is at least 128 px, so the 12 px always applies.
 */
const BAR_CLASS =
  "pointer-events-none absolute inset-x-0 top-1 z-20 flex h-8 items-center justify-between " +
  "px-[min(0.75rem,calc((100vw_-_var(--card-w))_/_4_-_1rem))] [--round-button-size:2rem] " +
  "card-wide:top-0 card-wide:h-14 card-wide:[--round-button-size:2.75rem]";

/** The logo's dark glass circle: 32 px like the bell below `card-wide`, 36 px from it. */
const LOGO_CIRCLE_CLASS = `${DARK_GLASS_CLASS} flex size-8 shrink-0 items-center justify-center rounded-full card-wide:size-9`;

/**
 * The academy's logo on a dark glass circle, or its first letter when it has no logo. The logo keeps a white
 * disc behind it, because an uploaded logo may be dark and would vanish on the glass. The strip no longer
 * shows the academy's name beside it, so the name is the logo's accessible name.
 */
function AcademyLogo({ academy }: { academy: TopBarAcademy }): ReactElement {
  if (academy.logo) {
    return (
      <span className={`${LOGO_CIRCLE_CLASS} p-0.5`}>
        <img src={academy.logo} alt={academy.name} className="size-full rounded-full bg-white object-contain p-px" />
      </span>
    );
  }

  return (
    <span role="img" aria-label={academy.name} className={`${LOGO_CIRCLE_CLASS} text-base font-semibold text-white`}>
      {academy.name.charAt(0)}
    </span>
  );
}

interface CardRowTopBarProps {
  academy: TopBarAcademy;
  /** What sits at the end of the strip: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The top strip of the card row: the academy's logo and the bell.
 *
 * @param props - The academy to show, and the content for the end of the strip.
 * @returns The strip.
 */
export function CardRowTopBar({ academy, children }: CardRowTopBarProps): ReactElement {
  return (
    <header className={BAR_CLASS}>
      <AcademyLogo academy={academy} />
      <div className="pointer-events-auto">{children}</div>
    </header>
  );
}
