/** The comments button at the end of the line under a post: a speech bubble and the number of comments. */

import type { ReactElement } from "react";

import { LINE_BUTTON_CLASS, LINE_BUTTON_OFF_CLASS } from "./reactionDisplay";

interface CommentsButtonProps {
  count: number;
  /** Whether the comments are showing under the post. */
  isOpen: boolean;
  onToggle: () => void;
}

/**
 * The comments toggle. It shows only the icon and the number; the label ("3 comments") is the accessible
 * name and the hover hint. `ms-auto` (a logical margin) pushes it to the end of the line, the left in Arabic.
 *
 * @param props - The comment count, whether the comments are open, and the toggle action.
 * @returns The button.
 */
export function CommentsButton({ count, isOpen, onToggle }: CommentsButtonProps): ReactElement {
  const label = `${count} comment${count === 1 ? "" : "s"}`;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-expanded={isOpen}
      title={label}
      className={`${LINE_BUTTON_CLASS} ${LINE_BUTTON_OFF_CLASS} ms-auto gap-1.5 px-2.5 text-xs`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-3.5">
        <path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-4.4 3.3A1 1 0 0 1 3 19.5V5a1 1 0 0 1 1-1Z" />
      </svg>
      {count}
    </button>
  );
}
