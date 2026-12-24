/**
 * Tailwind classes for the round glass buttons: the bell, the back arrow, the row arrows and the viewer's
 * buttons. They are 44 px across, unless a parent sets the CSS variable `--round-button-size` (the card row's
 * top strip does, to fit its bell beside the card on a phone). They set no `position`, so each user adds
 * `relative` or `absolute` as needed.
 */

import { DARK_GLASS_CLASS } from "./darkGlass";

const ROUND_ICON_BUTTON_BASE_CLASS =
  "flex size-[var(--round-button-size,2.75rem)] shrink-0 items-center justify-center rounded-full backdrop-blur-md " +
  "transition-colors focus-visible:outline-3 focus-visible:outline-offset-2";

/** The light glass button, for pages and the viewer; its keyboard focus ring is dark green. */
export const ROUND_ICON_BUTTON_CLASS =
  `${ROUND_ICON_BUTTON_BASE_CLASS} border border-mint bg-white/85 text-black hover:bg-white focus-visible:outline-pine`;

/** The dark glass button, for the card row (decision 0024), where the grass shows behind it; its focus ring is white. */
export const ROUND_ICON_BUTTON_DARK_CLASS =
  `${ROUND_ICON_BUTTON_BASE_CLASS} ${DARK_GLASS_CLASS} text-white hover:bg-neutral-800/80 focus-visible:outline-white`;
