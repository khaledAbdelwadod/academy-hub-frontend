/** Tailwind classes shared by every card in the row. */

/**
 * The look of one card: glass surface, soft shadow (deeper on the card in focus) and the moving edge.
 *
 * The card must sit directly inside a row slot (`<li>` with the classes `card-slot group/slot`): the
 * slot's `data-current` attribute marks the card in focus, which drives the deeper shadow here and the
 * stronger moving edge in `index.css`. The slot is also what is drawn smaller when its card is not in
 * focus (`index.css`), so the card needs no size classes of its own. The scrolling part of a card is an
 * inner element, never the card itself, so the moving edge stays put.
 */
export const CARD_SURFACE_CLASS =
  "card-edge relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] border border-mint bg-white/75 text-black backdrop-blur-2xl " +
  "shadow-[0_2px_4px_rgba(0,0,0,0.14),0_8px_22px_-4px_rgba(0,0,0,0.34)] " +
  "group-data-[current=true]/slot:shadow-[0_3px_6px_rgba(0,0,0,0.18),0_12px_24px_-4px_rgba(0,0,0,0.5)] " +
  "transition-[transform,box-shadow] duration-200";

/** The 3 px dark green keyboard focus ring, drawn inside the element so the row never clips it. */
export const CARD_FOCUS_RING_CLASS =
  "focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-pine";

/**
 * Finds the element inside a slot that takes keyboard focus when the row moves focus to that card.
 * A card marks it with the attribute `data-card-focus` (the card itself, or its main control).
 */
export const CARD_FOCUS_SELECTOR = "[data-card-focus]";
