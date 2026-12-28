/** Tailwind classes shared by every card in the row. */

import { DARK_GLASS_CLASS } from "../ui/darkGlass";

/**
 * The look of one card: dark glass (`DARK_GLASS_CLASS`), the large rounded corners, a soft deep shadow (deeper
 * on the card in view) and the moving edge. Text that sits on the card is white, and secondary text is white at
 * 70 % (`DARK_MUTED_TEXT_CLASS`); boxes inside the card (the news posts, the subscriptions block) use
 * `DARK_PANEL_CLASS`.
 *
 * The card must sit directly inside a row slot (`<li>` with the classes `card-slot group/slot`): the
 * slot's `data-current` attribute marks the card in view, which drives the deeper shadow here and the
 * stronger moving edge in `index.css`. The scrolling part of a card is an inner element, never the card
 * itself, so the moving edge stays put.
 */
export const CARD_SURFACE_CLASS =
  `card-edge ${DARK_GLASS_CLASS} relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] text-white ` +
  "shadow-[0_8px_32px_-4px_rgba(0,0,0,0.5)] " +
  "group-data-[current=true]/slot:shadow-[0_16px_48px_-8px_rgba(0,0,0,0.7)] " +
  "transition-[transform,box-shadow] duration-200";

/**
 * The padding inside every card, on the 4 px scale: 16 px, and 24 px from 640 px wide. The news posts and
 * the subscriptions block sit inside it, so their edges line up.
 */
export const CARD_PADDING_CLASS = "p-4 sm:p-6";

/**
 * The 3 px white keyboard focus ring, drawn inside the element so the row never clips it. White, because
 * it is the clearest ring on dark glass.
 */
export const CARD_FOCUS_RING_CLASS =
  "focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white";

/**
 * The green pill that opens a window's page: the one place `mint` is used on a page card. The text is 20 px
 * bold, which counts as large text, so white on `mint` (about 3.2:1) meets the 3:1 that large text needs.
 */
export const CARD_OPEN_BUTTON_CLASS =
  "flex h-11 shrink-0 items-center justify-center rounded-full bg-mint px-8 text-xl font-bold text-white";

/**
 * Finds the element inside a slot that takes keyboard focus when the row moves focus to that card.
 * A card marks it with the attribute `data-card-focus` (the card itself, or its main control).
 */
export const CARD_FOCUS_SELECTOR = "[data-card-focus]";
