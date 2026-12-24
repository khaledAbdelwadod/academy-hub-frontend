/** Tailwind classes shared by every card in the row. */

/**
 * The look of one card: the tinted grass picture (`card-grass`, defined once in `index.css`), soft shadow
 * (deeper on the card in focus) and the moving edge. Text that sits directly on the card is white (see
 * `CARD_TEXT_CLASS`); boxes inside the card (the news posts, the subscriptions block) set their own dark text.
 *
 * The card must sit directly inside a row slot (`<li>` with the classes `card-slot group/slot`): the
 * slot's `data-current` attribute marks the card in focus, which drives the deeper shadow here and the
 * stronger moving edge in `index.css`. The slot is also what is drawn smaller when its card is not in
 * focus (`index.css`), so the card needs no size classes of its own. The scrolling part of a card is an
 * inner element, never the card itself, so the moving edge stays put.
 */
export const CARD_SURFACE_CLASS =
  "card-edge card-grass relative flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] border border-mint text-white " +
  "shadow-[0_2px_4px_rgba(0,0,0,0.14),0_8px_22px_-4px_rgba(0,0,0,0.34)] " +
  "group-data-[current=true]/slot:shadow-[0_3px_6px_rgba(0,0,0,0.18),0_12px_24px_-4px_rgba(0,0,0,0.5)] " +
  "transition-[transform,box-shadow] duration-200";

/**
 * White text with the app's text-on-video shadow, for text that sits directly on a card. Put it on the
 * element itself and not on a container: a text shadow is inherited, and it would reach the dark text of
 * the white boxes inside the card.
 */
export const CARD_TEXT_CLASS = "text-white [text-shadow:0_1px_6px_rgba(0,0,0,0.6)]";

/**
 * The 3 px white keyboard focus ring, drawn inside the element so the row never clips it. White, because
 * the dark green ring used before could not be seen on the dark grass.
 */
export const CARD_FOCUS_RING_CLASS =
  "focus-visible:outline-3 focus-visible:-outline-offset-4 focus-visible:outline-white";

/**
 * Finds the element inside a slot that takes keyboard focus when the row moves focus to that card.
 * A card marks it with the attribute `data-card-focus` (the card itself, or its main control).
 */
export const CARD_FOCUS_SELECTOR = "[data-card-focus]";
