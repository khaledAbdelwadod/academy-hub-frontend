/** The full-screen grass picture behind the card row (0024), Members (0032), Membership Requests (0035) and Newsletters (0040). */

import type { ReactElement } from "react";

import grassPicture from "../../assets/windowbackground/green_field.jpg";

/**
 * The grass behind the cards: the picture, covering the screen, blurred a little and darkened by 25 % so the
 * cards stand out. It is one fixed layer behind everything, so the blur is worked out once and not again
 * while the page scrolls. The picture is scaled up a little (`scale-110`) so the blur never leaves a pale
 * fringe at the screen's edges. The dark green under it shows while the picture loads.
 *
 * @returns The layer; it is hidden from screen readers and takes no clicks.
 */
export function CardRowBackdrop(): ReactElement {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-pine">
      <img src={grassPicture} alt="" decoding="async" className="size-full scale-110 object-cover blur-sm" />
      <div className="absolute inset-0 bg-black/25" />
    </div>
  );
}
