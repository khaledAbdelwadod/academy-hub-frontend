/** The fixed bar over the windows: the title of the window in view, and the bell. */

import type { ReactElement, ReactNode } from "react";

import { DARK_GLASS_CLASS } from "../ui/darkGlass";

/** Its side margins match the windows' (see the row slots in `CardRow.tsx`), so the edges line up. */
const BAR_CLASS =
  "relative z-20 mx-1.5 mt-1.5 flex h-14 shrink-0 items-center justify-between gap-2 rounded-2xl " +
  `ps-4 pe-1.5 text-white lg:mx-14 lg:ps-6 ${DARK_GLASS_CLASS}`;

interface CardRowHeaderProps {
  title: string;
  /** What sits at the end of the bar: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The top bar of the card row. It stays still while the windows slide; only its title changes. A long
 * title takes a second line and is then cut off.
 *
 * @param props - The title of the window in view, and the content for the end of the bar.
 * @returns The bar.
 */
export function CardRowHeader({ title, children }: CardRowHeaderProps): ReactElement {
  return (
    <header className={BAR_CLASS}>
      <h1 className="line-clamp-2 min-w-0 text-lg font-semibold leading-tight [overflow-wrap:anywhere]">{title}</h1>
      {children}
    </header>
  );
}
