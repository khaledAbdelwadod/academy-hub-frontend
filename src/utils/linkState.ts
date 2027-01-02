/** What a page reads from its address and navigation state: an id, and whether it was opened from a list. */

/**
 * An id from the address.
 *
 * @param value - The raw route parameter.
 * @returns The id, or null when it is not digits only.
 */
export function parseId(value: string | undefined): number | null {
  return value && /^\d{1,15}$/.test(value) ? Number(value) : null;
}

/** Set on a page opened from a list, or from the page it returns to after saving. */
export const FROM_LIST_STATE = { fromList: true } as const;

/**
 * Check a page's navigation state.
 *
 * @param state - The raw `location.state`, which the router types loosely.
 * @returns True when the state says so.
 */
export function cameFromList(state: unknown): boolean {
  return typeof state === "object" && state !== null && "fromList" in state && state.fromList === true;
}
