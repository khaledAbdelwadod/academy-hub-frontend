/** One tickable row of a dark picker: the box, the name and, at the end, a quiet detail such as the role. */

import type { ReactElement } from "react";

import { DARK_MUTED_TEXT_CLASS, DARK_PANEL_CLASS } from "./darkGlass";

interface CheckRowProps {
  name: string;
  detail?: string;
  isChecked: boolean;
  onToggle: () => void;
}

export function CheckRow({ name, detail, isChecked, onToggle }: CheckRowProps): ReactElement {
  return (
    <li>
      <label className={`flex min-h-11 items-center gap-3 ${DARK_PANEL_CLASS} py-2!`}>
        <input type="checkbox" checked={isChecked} onChange={onToggle} className="size-5 shrink-0 accent-mint" />
        <bdi className="min-w-0 flex-1 [overflow-wrap:anywhere]">{name}</bdi>
        {detail && <span className={`text-xs capitalize ${DARK_MUTED_TEXT_CLASS}`}>{detail}</span>}
      </label>
    </li>
  );
}
