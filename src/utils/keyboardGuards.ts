/** Checks on a keyboard event's target, so app-wide shortcuts (Esc, Left/Right) never hijack typing or dialogs. */

const TEXT_ENTRY_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);
/** Media elements use the arrow keys themselves (seeking), so a shortcut must leave them alone. */
const MEDIA_TAGS = new Set(["VIDEO", "AUDIO"]);

/**
 * Whether the key event came from somewhere the user is typing or choosing a value.
 *
 * @param target - The event's target.
 * @returns True for inputs, text areas, selects and editable content.
 */
export function isTextEntryTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return TEXT_ENTRY_TAGS.has(target.tagName) || target.isContentEditable;
}

/**
 * Whether the key event came from a video or audio player.
 *
 * @param target - The event's target.
 * @returns True for `<video>` and `<audio>` elements.
 */
export function isMediaTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && MEDIA_TAGS.has(target.tagName);
}

/**
 * Whether a modal window (an element marked `aria-modal`) is currently open anywhere on the page.
 *
 * @returns True when at least one modal window is in the document.
 */
export function hasOpenDialog(): boolean {
  return document.querySelector('[aria-modal="true"]') !== null;
}
