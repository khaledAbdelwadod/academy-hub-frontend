/** The composer's text tools: bold, italic and emoji, working on the text box's selection. */

import type { ReactElement, RefObject } from "react";

import { TOOL_BUTTON_CLASS } from "./composerStyles";
import { EmojiPickerButton } from "./EmojiPickerButton";

interface ComposerToolbarProps {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  value: string;
  onChange: (value: string) => void;
}

/** Give the text box focus again with the cursor at `cursor`, once the new text is in it. */
function restoreCursor(textarea: HTMLTextAreaElement, cursor: number): void {
  requestAnimationFrame(() => {
    textarea.focus();
    textarea.setSelectionRange(cursor, cursor);
  });
}

/**
 * The tools row.
 *
 * @param props - The text box, its text and how to change it.
 * @returns The three buttons.
 */
export function ComposerToolbar({ textareaRef, value, onChange }: ComposerToolbarProps): ReactElement {
  /** Put `before` + selection (or `fallback`) + `after` where the selection is. */
  function replaceSelection(before: string, fallback: string, after: string): void {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const { selectionStart: start, selectionEnd: end } = textarea;
    const middle = value.slice(start, end) || fallback;
    onChange(`${value.slice(0, start)}${before}${middle}${after}${value.slice(end)}`);
    restoreCursor(textarea, start + before.length + middle.length + after.length);
  }

  /** An emoji takes the place of the selection. */
  function insertEmoji(emoji: string): void {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const { selectionStart: start, selectionEnd: end } = textarea;
    onChange(`${value.slice(0, start)}${emoji}${value.slice(end)}`);
    restoreCursor(textarea, start + emoji.length);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => replaceSelection("**", "text", "**")}
        aria-label="Bold"
        title="Bold"
        className={`${TOOL_BUTTON_CLASS} text-xs font-extrabold`}
      >
        B
      </button>
      <button
        type="button"
        onClick={() => replaceSelection("*", "text", "*")}
        aria-label="Italic"
        title="Italic"
        className={`${TOOL_BUTTON_CLASS} text-xs font-bold italic`}
      >
        I
      </button>
      <EmojiPickerButton onPick={insertEmoji} />
    </div>
  );
}
