/** The line icons of the windows: one per page card (also drawn on the card), and those of the windows without a page. */

import type { ReactElement } from "react";

import { LineIcon } from "../ui/LineIcon";
import type { PageCardId } from "./cardCatalog";

interface PageCardIconProps {
  id: PageCardId;
  /** Tailwind size classes for the drawing. */
  className: string;
}

/**
 * Draw the icon of a page card.
 *
 * @param props - The card id and the size classes.
 * @returns A decorative SVG, hidden from screen readers.
 */
export function PageCardIcon({ id, className }: PageCardIconProps): ReactElement {
  return <LineIcon className={className}>{SHAPES[id]}</LineIcon>;
}

/**
 * The account window's icon.
 *
 * @param props - The size classes.
 * @returns A decorative SVG.
 */
export function AccountIcon({ className }: { className: string }): ReactElement {
  return (
    <LineIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="10" r="3" />
      <path d="M6.3 18.6c1-2.4 3.1-3.6 5.7-3.6s4.7 1.2 5.7 3.6" />
    </LineIcon>
  );
}

/**
 * The Home window's icon.
 *
 * @param props - The size classes.
 * @returns A decorative SVG.
 */
export function HomeIcon({ className }: { className: string }): ReactElement {
  return (
    <LineIcon className={className}>
      <path d="M3.5 11 12 4l8.5 7" />
      <path d="M5.5 9.5V20h13V9.5M10 20v-5h4v5" />
    </LineIcon>
  );
}

/**
 * The Academy info window's icon.
 *
 * @param props - The size classes.
 * @returns A decorative SVG.
 */
export function InfoIcon({ className }: { className: string }): ReactElement {
  return (
    <LineIcon className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5.5M12 7.5h.01" />
    </LineIcon>
  );
}

/**
 * The Join request window's icon.
 *
 * @param props - The size classes.
 * @returns A decorative SVG.
 */
export function JoinIcon({ className }: { className: string }): ReactElement {
  return (
    <LineIcon className={className}>
      <circle cx="9.5" cy="8" r="3.4" />
      <path d="M3 20c.4-3.6 3.1-5.8 6.5-5.8s6.1 2.2 6.5 5.8M18.5 8v6M15.5 11h6" />
    </LineIcon>
  );
}

const SHAPES: Record<PageCardId, ReactElement> = {
  directory: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9z" />
    </>
  ),
  members: (
    <>
      <circle cx="9" cy="8.5" r="3.2" />
      <path d="M2.8 19.5c.5-3.2 3-5.2 6.2-5.2s5.7 2 6.2 5.2" />
      <circle cx="17" cy="9.5" r="2.5" />
      <path d="M17.5 14.4c2.2.2 3.7 1.8 4 4.4" />
    </>
  ),
  "membership-requests": (
    <>
      <path d="M3 13.5 5.8 5.8A2 2 0 0 1 7.7 4.5h8.6a2 2 0 0 1 1.9 1.3L21 13.5" />
      <path d="M3 13.5V18a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4.5h-5.2l-1.3 2.2H9.5L8.2 13.5H3z" />
    </>
  ),
  newsletters: (
    <>
      <rect x="3.5" y="4.5" width="14" height="15" rx="2" />
      <path d="M17.5 8.5H20a.5.5 0 0 1 .5.5v8.5a2 2 0 0 1-2 2" />
      <path d="M7 9h7M7 12.5h7M7 16h4" />
    </>
  ),
  teams: (
    <>
      <path d="M6 21V4" />
      <path d="M6 4.5h11.5l-2.3 3.8 2.3 3.7H6" />
    </>
  ),
  subscriptions: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <path d="M3 10h18M7 14.5h4" />
    </>
  ),
  events: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  "academy-profile": (
    <>
      <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
      <circle cx="15" cy="7" r="2" />
      <circle cx="9" cy="17" r="2" />
    </>
  ),
  users: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M5 20c.5-4 3.3-6.5 7-6.5s6.5 2.5 7 6.5" />
    </>
  ),
  academies: (
    <>
      <path d="M4 20.5V8.5L12 4l8 4.5v12" />
      <path d="M2.5 20.5h19" />
      <path d="M9 20.5v-5h6v5M9 11h.01M15 11h.01" />
    </>
  ),
  memberships: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
      <circle cx="9" cy="11" r="2" />
      <path d="M5.8 16c.7-1.6 1.9-2.3 3.2-2.3s2.5.7 3.2 2.3M14.5 10h3.5M14.5 13.5h2.5" />
    </>
  ),
  fees: (
    <>
      <path d="M6 3.5h12v17l-3-2-3 2-3-2-3 2z" />
      <path d="M9.5 8.5h5M9.5 12h5" />
    </>
  ),
};
