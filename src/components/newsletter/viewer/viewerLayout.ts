/** What the post viewer needs to know about the size of the screen and about its dark background. */

/**
 * From this width the viewer is laid out like a photo viewer (the media beside a panel); below it, it is a
 * full-screen sheet. It is Tailwind's `lg` breakpoint (64 rem, which is 1024 px at the default font size):
 * the classes with the `lg:` prefix in the viewer's files and this test must always agree.
 */
export const WIDE_VIEWER_QUERY = "(min-width: 64rem)";

/**
 * Whether the screen is wide enough for the photo-viewer layout, right now.
 *
 * @returns True from 1024 px wide.
 */
export function isWideViewer(): boolean {
  return window.matchMedia(WIDE_VIEWER_QUERY).matches;
}

/** Marks an element as part of the dark background: pressing it on a wide screen closes the viewer. */
export const BACKDROP_PROPS = { "data-viewer-backdrop": "" } as const;

/**
 * Whether a press landed on the dark background (and not on a picture, a video, a button or the panel).
 *
 * @param target - The target of the pointer or click event.
 * @returns True when the target is marked with `BACKDROP_PROPS`.
 */
export function isBackdropTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.dataset.viewerBackdrop !== undefined;
}
