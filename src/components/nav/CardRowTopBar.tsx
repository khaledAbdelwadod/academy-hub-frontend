/** The card row's top strip: the academy's logo and name at the start, the bell at the end. */

import type { ReactElement, ReactNode } from "react";

/** The academy shown at the top start of the card row. */
interface TopBarAcademy {
  name: string;
  logo: string | null;
}

/** White text with a soft dark shadow, the app's usual way to keep text readable straight on the video. */
const TEXT_ON_VIDEO_CLASS = "text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]";

/**
 * The strip's two layouts (the `card-wide` size is defined in `index.css`).
 *
 * - Below it: a normal row, 56 px high, above the cards; the card row starts under it.
 * - From it: the strip lies over the top of the screen, so the card in focus can run the full height. It
 *   ignores the pointer (the logo and name are not controls, and the bell turns the pointer back on), so
 *   the top edge of the card in focus stays clickable.
 *
 * Either way the 56 px height puts the logo, the name and the bell on one line, at the bell's usual height.
 */
const BAR_CLASS =
  "pointer-events-none relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 px-3 " +
  "card-wide:absolute card-wide:inset-x-0 card-wide:top-0";

/**
 * From the `card-wide` size the logo and name must stay inside the free space beside the card in focus:
 * half of what the card leaves (`--card-w`, see `index.css`), less the 12 px padding at the start of the
 * strip and an 8 px gap to the card. Below it the name only has to leave room for the bell, which the
 * row does by itself.
 */
const BADGE_CLASS =
  "flex min-w-0 items-center gap-2 card-wide:max-w-[calc((100vw_-_var(--card-w))_/_2_-_20px)]";

/** The academy's logo, or its first letter on a coloured tile when it has none. */
function AcademyLogo({ academy }: { academy: TopBarAcademy }): ReactElement {
  if (academy.logo) {
    return (
      <img
        src={academy.logo}
        alt=""
        className="size-9 shrink-0 rounded-lg border border-mint bg-white object-contain p-0.5"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sand to-coral text-base text-white"
    >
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
 * The top strip of the card row.
 *
 * The name is cut after two lines: beside the card in focus there is room for no more. Screen readers
 * still read all of it.
 *
 * @param props - The academy to show, and the content for the end of the strip.
 * @returns The strip.
 */
export function CardRowTopBar({ academy, children }: CardRowTopBarProps): ReactElement {
  return (
    <header className={BAR_CLASS}>
      <div className={BADGE_CLASS}>
        <AcademyLogo academy={academy} />
        <p
          className={`line-clamp-2 min-w-0 text-sm leading-tight [overflow-wrap:anywhere] ${TEXT_ON_VIDEO_CLASS}`}
        >
          {academy.name}
        </p>
      </div>
      <div className="pointer-events-auto">{children}</div>
    </header>
  );
}
