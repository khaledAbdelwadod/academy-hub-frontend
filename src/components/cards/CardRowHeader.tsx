/** The fixed bar over the windows: the standard title bar, lined up with the windows below it. */

import type { ReactElement, ReactNode } from "react";

import { TitleBar } from "../ui/TitleBar";

interface CardRowHeaderProps {
  title: string;
  /** Set while the window in view shows an inner view; the bar then has a Back button that leaves it. */
  onBack?: (() => void) | undefined;
  /** What sits at the end of the bar: the notification bell, or nothing. */
  children?: ReactNode;
}

/**
 * The top bar of the card row. It stays still while the windows slide; only its title and Back button change.
 *
 * @param props - The title of the window in view, its Back action if any, and the content for the end of the bar.
 * @returns The bar.
 */
export function CardRowHeader({ title, onBack, children }: CardRowHeaderProps): ReactElement {
  // From `lg` the windows have wider side margins for the arrow buttons (see the row slots in `CardRow.tsx`).
  return (
    <div className="shrink-0 lg:px-12.5">
      <TitleBar title={title} onBack={onBack}>
        {children}
      </TitleBar>
    </div>
  );
}
