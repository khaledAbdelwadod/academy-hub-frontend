/** The comments button at the end of the line under a post: a speech bubble and the number of comments. */

import type { ReactElement } from "react";

import type { FeedSurface } from "./feedSurface";
import { LINE_BUTTON_CLASS, LINE_TONE } from "./reactionDisplay";

interface CommentsButtonProps {
  count: number;
  /** What the line sits on; decides the button's colours. */
  surface: FeedSurface;
  /** Called when the button is pressed, with the button itself so the host can give focus back to it later. */
  onOpen: (button: HTMLButtonElement) => void;
}

/**
 * The comments button. It shows only the icon and the number; the label ("3 comments") is the accessible
 * name and the hover hint. Pressing it takes the member to the post's comments (in the full-screen viewer).
 * `ms-auto` (a logical margin) pushes it to the end of the line, the left in Arabic.
 *
 * @param props - The comment count, what the line sits on, and what to do when it is pressed.
 * @returns The button.
 */
export function CommentsButton({ count, surface, onOpen }: CommentsButtonProps): ReactElement {
  const tone = LINE_TONE[surface];
  const label = `${count} comment${count === 1 ? "" : "s"}`;
  return (
    <button
      type="button"
      onClick={(event) => onOpen(event.currentTarget)}
      aria-label={label}
      title={label}
      className={`${LINE_BUTTON_CLASS} ${tone.focus} ${tone.buttonOff} ms-auto gap-1.5 px-2.5 text-xs`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-3.5">
        <path d="M4 4h16a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9l-4.4 3.3A1 1 0 0 1 3 19.5V5a1 1 0 0 1 1-1Z" />
      </svg>
      {count}
    </button>
  );
}
