/** Classes shared by the composer's tools. */

import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";

/** A 32 px square tool button (bold, italic, emoji) on dark glass. */
export const TOOL_BUTTON_CLASS =
  "flex size-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white " +
  `transition-colors hover:bg-white/20 ${DARK_FOCUS_RING_CLASS}`;
