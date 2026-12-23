/** Remembers the last page (not the card row) the user was on, so the row can reopen on that page's card. */

import { useState } from "react";

/**
 * Track the most recent address that is not the card row.
 *
 * While the user is on a page this equals the current address; once they are back on the card row it
 * still names the page they just left. It is null until a page has been visited.
 *
 * The value is derived while rendering (the "adjust state during render" pattern from the React
 * docs) so the row already knows the page on its very first render, not one render later.
 *
 * @param pathname - The current address.
 * @param homePath - The card row's address.
 * @returns The last page's address, or null.
 */
export function useLastPagePath(pathname: string, homePath: string): string | null {
  const [lastPagePath, setLastPagePath] = useState<string | null>(null);

  if (pathname !== homePath && pathname !== lastPagePath) {
    setLastPagePath(pathname);
  }
  return lastPagePath;
}
