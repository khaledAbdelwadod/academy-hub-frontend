/** The mint "+" button that sits beside a list's search box: "+ Member", "+ Add Team", "+ Assign", "+ Plan". */

import type { ReactElement, ReactNode } from "react";

import { DARK_FOCUS_RING_CLASS } from "./darkGlass";
import { LineIcon } from "./LineIcon";

interface AddButtonProps {
  /** What is added, as shown after the plus. */
  children: ReactNode;
  /** The spoken name, where the visible word alone does not say what happens. */
  label?: string;
  /** For a page that puts the focus back on the button. */
  id?: string;
  disabled?: boolean;
  onClick: () => void;
}

/**
 * The button. Its text is near-black: white on mint is below the 4.5:1 contrast that text needs (decision 0059).
 *
 * @param props - The word after the plus, the spoken name, an id, whether it is off, and what it does.
 * @returns The button.
 */
export function AddButton({ children, label, id, disabled = false, onClick }: AddButtonProps): ReactElement {
  return (
    <button
      id={id}
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-mint pe-5 ps-4 text-base font-bold text-neutral-950 enabled:hover:bg-mint/85 disabled:cursor-not-allowed disabled:opacity-40 ${DARK_FOCUS_RING_CLASS}`}
    >
      <LineIcon className="size-5">
        <path d="M12 5v14M5 12h14" />
      </LineIcon>
      {children}
    </button>
  );
}
