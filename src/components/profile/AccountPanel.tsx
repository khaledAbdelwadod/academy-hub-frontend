/** One titled dark panel of the Account window. */

import { useId } from "react";
import type { ReactElement, ReactNode } from "react";

import { DARK_FOCUS_RING_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";
import { ACCOUNT_PANEL_TITLES } from "./accountPanelList";
import type { AccountPanelId } from "./accountPanelList";

interface AccountPanelProps {
  /** Which panel this is: it decides the heading and marks the section so it can be found. */
  id: AccountPanelId;
  children: ReactNode;
}

/**
 * A panel like the news posts, with a heading that names it. The heading can take focus from code, and the
 * scroll margin keeps a gap above the panel when it is scrolled into view.
 *
 * @param props - The panel's id and the content.
 * @returns The panel.
 */
export function AccountPanel({ id, children }: AccountPanelProps): ReactElement {
  const titleId = useId();

  return (
    <section
      aria-labelledby={titleId}
      data-panel={id}
      className={`min-w-0 scroll-mt-4 sm:scroll-mt-6 ${DARK_PANEL_CLASS}`}
    >
      <h3
        id={titleId}
        tabIndex={-1}
        className={`mb-4 rounded-md text-lg font-semibold ${DARK_FOCUS_RING_CLASS}`}
      >
        {ACCOUNT_PANEL_TITLES[id]}
      </h3>
      {children}
    </section>
  );
}
