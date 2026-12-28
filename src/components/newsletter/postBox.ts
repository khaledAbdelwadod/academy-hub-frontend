/** The box of a post (and of the composer) for what it sits on. */

import { DARK_GLASS_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";

/** Inside a dark card (the Home card, the Newsletters window): a panel one step lighter than the card. */
export const CARD_POST_BOX_CLASS = DARK_PANEL_CLASS;

/**
 * Directly on the grass background (the Newsletters page): dark glass of its own, like the member cards.
 * `relative` lets a box whose popup hangs below it be raised above the next one.
 */
export const PAGE_POST_BOX_CLASS = `relative rounded-[22px] p-4 text-white sm:p-5 ${DARK_GLASS_CLASS}`;
