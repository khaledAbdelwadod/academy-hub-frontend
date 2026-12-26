/** One titled dark panel of the Account window. */

import { useId } from "react";
import type { ReactElement, ReactNode } from "react";

import { DARK_PANEL_CLASS } from "../ui/darkGlass";

interface AccountPanelProps {
  title: string;
  children: ReactNode;
}

/**
 * A panel like the news posts, with a heading that names it.
 *
 * @param props - The heading and the content.
 * @returns The panel.
 */
export function AccountPanel({ title, children }: AccountPanelProps): ReactElement {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className={`min-w-0 ${DARK_PANEL_CLASS}`}>
      <h3 id={titleId} className="mb-4 text-lg font-semibold">
        {title}
      </h3>
      {children}
    </section>
  );
}
