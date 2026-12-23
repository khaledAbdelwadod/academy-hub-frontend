/** The sentence shown to a person when an action fails. */

/**
 * Pick the text to show for a failed action.
 *
 * @param error - Whatever was thrown.
 * @param fallback - The sentence to use when `error` is not an `Error` with a message.
 * @returns The error's own message, or the fallback.
 */
export function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}
