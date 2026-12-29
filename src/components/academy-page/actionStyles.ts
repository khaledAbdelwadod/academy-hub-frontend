/** The looks shared by the academy page's boxes and buttons. */

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";

/** A dark glass box of the page. */
export const BOX_CLASS = `rounded-[22px] p-4 text-white sm:p-5 ${DARK_GLASS_CLASS}`;

export const BUTTON_CLASS = `flex min-h-11 flex-1 items-center justify-center rounded-full border px-4 text-base font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`;

// Near-black on mint: white on mint is hard to read (decision 0049).
export const PRIMARY_BUTTON_CLASS = `${BUTTON_CLASS} border-mint bg-mint text-neutral-950 hover:bg-mint/85`;
