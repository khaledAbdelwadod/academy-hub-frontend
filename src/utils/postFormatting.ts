/** How newsletter posts and comments are written out: safe **bold** / *italic* text, and the time shown with them.
 *
 * User text is HTML-escaped first, then only `**bold**` and `*italic*` markers (inserted by
 * the composer's toolbar, see ComposerToolbar.tsx) are turned into real tags - nothing else about
 * the input is ever treated as HTML, so this is safe to render via dangerouslySetInnerHTML.
 */

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/**
 * Escape a post/comment body and apply bold/italic markup.
 *
 * @param body - The raw, user-typed text (may contain `**bold**` and/or `*italic*` markers).
 * @returns HTML-safe markup with `<strong>`/`<em>` tags substituted in.
 */
export function formatPostBody(body: string): string {
  const escaped = escapeHtml(body);
  const bolded = escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  return bolded.replace(/\*(.+?)\*/g, "<em>$1</em>");
}

/**
 * Write out the time a post or a comment was made, in the viewer's own language and time zone.
 *
 * @param value - The time as the API sends it (an ISO 8601 string).
 * @returns The date and time as text, e.g. "12/23/2026, 9:30:00 AM".
 */
export function formatPostDateTime(value: string): string {
  return new Date(value).toLocaleString();
}
