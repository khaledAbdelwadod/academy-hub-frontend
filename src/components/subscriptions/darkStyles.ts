/** The buttons, cards and page frame of the Subscriptions pages. */

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";

const BUTTON_CLASS = `flex min-h-11 items-center justify-center rounded-full border px-5 py-2 text-center text-sm font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`;

/** Near-black on mint: white on mint is below the 4.5:1 contrast that small text needs. */
export const MINT_BUTTON_CLASS = `${BUTTON_CLASS} border-mint bg-mint text-neutral-950 enabled:hover:bg-mint/85`;

export const OUTLINE_BUTTON_CLASS = `${BUTTON_CLASS} border-white/25 bg-neutral-950/75 text-white enabled:hover:bg-neutral-800`;

export const DANGER_BUTTON_CLASS = `${BUTTON_CLASS} border-red-300/70 bg-red-500/10 text-red-200 enabled:hover:bg-red-500/25`;

/** A dark glass card. */
export const GLASS_CARD_CLASS = `min-w-0 rounded-[22px] p-4 text-white ${DARK_GLASS_CLASS}`;

/** One column on phones, two from 700 px, three from 1100 px. */
export const CARD_GRID_CLASS = "grid grid-cols-1 gap-3 min-[700px]:grid-cols-2 min-[1100px]:grid-cols-3";

export const PAGE_CLASS = "mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8";

/** The narrower frame of a form page. */
export const FORM_PAGE_CLASS = "mx-auto flex w-full max-w-[900px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8";
