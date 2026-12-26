/**
 * Tailwind classes for the dark glass look of the card row (decision 0024): the cards, the round buttons and
 * the logo sit on the glass, and the panels inside a card (news posts, subscriptions, account forms) are one step
 * lighter.
 * Text on it is white, or white at 70 % for the secondary text; `mint` is kept for actions and active states
 * and `coral` for alerts.
 */

/** The glass without a border: near-black at 75 %, with the picture behind it blurred. For a box whose border has another colour. */
export const DARK_GLASS_FILL_CLASS = "bg-neutral-950/75 backdrop-blur-md";

/** The glass itself: its fill and a thin light border (white at 15 %). */
export const DARK_GLASS_CLASS = `border border-white/15 ${DARK_GLASS_FILL_CLASS}`;

/** Secondary text on dark glass (dates, roles, hints): white at 70 %. */
export const DARK_MUTED_TEXT_CLASS = "text-white/70";

/**
 * A panel inside a dark card: one step lighter than the card (white at 7 % on it), with its own padding. It is
 * deliberately not blurred: a blur inside a blurred card would show nothing and only cost drawing time.
 */
export const DARK_PANEL_CLASS = "rounded-2xl border border-white/10 bg-white/7 p-4 text-white sm:p-5";

/** An error message on a dark card: a coral-tinted panel with white text (coral text alone is too dim on dark). */
export const DARK_ERROR_CLASS =
  "rounded-2xl border border-coral/40 bg-coral/15 px-4 py-3 text-center text-white";

/** A short error line under a form on a dark panel. */
export const DARK_ERROR_TEXT_CLASS = "text-sm text-red-300";

/** The label of a form field on a dark panel. */
export const DARK_LABEL_CLASS = "text-white";

/**
 * A text input or select on a dark panel. `scheme-dark` makes the browser draw the date picker and the
 * option list dark too.
 */
export const DARK_INPUT_CLASS =
  "scheme-dark border-white/25 bg-black/35 text-white placeholder:text-white/50 focus:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60";

/** The 3 px white keyboard focus ring of a small control on a dark card; white is the clearest ring on dark. */
export const DARK_FOCUS_RING_CLASS =
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white";
