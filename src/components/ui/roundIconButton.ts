/**
 * Tailwind classes for the round glass buttons: the bell, the back arrow and the row arrows.
 * They are 44 px across, unless a parent sets the CSS variable `--round-button-size` (the card row's top
 * strip does, to fit its bell beside the card on a phone). The keyboard focus ring is dark green, unless a
 * parent sets `--round-button-ring` (the card row does, to white: dark green cannot be seen on its black
 * background). It sets no `position`, so each user adds `relative` or `absolute` as needed.
 */

export const ROUND_ICON_BUTTON_CLASS =
  "flex size-[var(--round-button-size,2.75rem)] shrink-0 items-center justify-center rounded-full border border-mint bg-white/85 text-black " +
  "backdrop-blur-md transition-colors hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 " +
  "focus-visible:outline-[color:var(--round-button-ring,var(--color-pine))]";
