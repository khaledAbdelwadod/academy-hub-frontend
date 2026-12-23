/** Which account window is open, and putting keyboard focus back on the button that opened it. */

import { useCallback, useEffect, useRef, useState } from "react";

import type { AccountWindowName } from "../components/profile/AccountWindows";

export interface AccountWindowControls {
  /** The open window, or null. */
  name: AccountWindowName | null;
  /** Open a window; `opener` is the button to give focus back to when it closes. */
  open: (name: AccountWindowName, opener: HTMLElement) => void;
  close: () => void;
}

/**
 * Track the open account window.
 *
 * Focus returns to the opening button only after the window is gone and the page behind it is no
 * longer inert, which is why it happens in an effect and not inside `close`.
 *
 * @returns The open window's name and the functions to open and close it.
 */
export function useAccountWindow(): AccountWindowControls {
  const [name, setName] = useState<AccountWindowName | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const open = useCallback((windowName: AccountWindowName, opener: HTMLElement) => {
    openerRef.current = opener;
    setName(windowName);
  }, []);
  const close = useCallback(() => setName(null), []);

  useEffect(() => {
    if (name === null) openerRef.current?.focus();
  }, [name]);

  return { name, open, close };
}
