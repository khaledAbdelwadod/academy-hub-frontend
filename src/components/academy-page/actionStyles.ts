/** The looks shared by the academy page's boxes and buttons. */

import { DARK_FOCUS_RING_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";

/** A box inside one of the page's windows. */
export const BOX_CLASS = DARK_PANEL_CLASS;

export const BUTTON_CLASS = `flex min-h-11 flex-1 items-center justify-center rounded-full border px-4 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`;

// Near-black on mint: white on mint is hard to read (decision 0049).
export const PRIMARY_BUTTON_CLASS = `${BUTTON_CLASS} border-mint bg-mint text-neutral-950 hover:bg-mint/85`;
