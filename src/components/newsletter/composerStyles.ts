/** Classes shared by the composer and the post edit form. */

import { DARK_FOCUS_RING_CLASS, DARK_INPUT_CLASS } from "../ui/darkGlass";

/** The text box of a post: at least 156 px tall (about seven lines); each paragraph follows its own language. */
export const POST_TEXTAREA_CLASS = `user-text min-h-39 w-full rounded-lg border px-3 py-2 text-sm ${DARK_INPUT_CLASS}`;

/** The look of a 32 px high tool button on dark glass, without its width. */
const TOOL_SURFACE_CLASS =
  "flex h-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white " +
  `transition-colors hover:bg-white/20 ${DARK_FOCUS_RING_CLASS}`;

/** A square tool button (bold, italic, emoji). */
export const TOOL_BUTTON_CLASS = `${TOOL_SURFACE_CLASS} w-8`;

/** A tool button with words on it ("+ Media"), pushed to the end of the tools row. */
export const WIDE_TOOL_BUTTON_CLASS = `${TOOL_SURFACE_CLASS} ms-auto gap-1.5 px-2.5 text-xs font-bold`;
