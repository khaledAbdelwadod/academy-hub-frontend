/** The composer's emoji button: opens a small grid of emoji and hands the chosen one back. */

import { useState } from "react";
import type { ReactElement } from "react";

const EMOJI_OPTIONS = [
  "😊", "😂", "😍", "🤩", "🥳", "😢", "😮", "🙏",
  "👍", "👏", "🙌", "💪", "❤️", "🔥", "✨", "💯",
  "⚽", "🏆", "🥇", "🏅", "🎯", "📣", "📅", "✅",
];

interface EmojiPickerButtonProps {
  /** Called with the emoji the user picked; the picker closes itself afterwards. */
  onPick: (emoji: string) => void;
}

/**
 * Emoji button with its popup grid.
 *
 * @param props - Where to send the picked emoji.
 * @returns The button and, when open, the grid.
 */
export function EmojiPickerButton({ onPick }: EmojiPickerButtonProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  function handlePick(emoji: string): void {
    onPick(emoji);
    setIsOpen(false);
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label="Add emoji"
        title="Add emoji"
        className="rounded-lg border border-mint bg-white px-2.5 py-1.5 text-sm transition-colors hover:bg-mint/15"
      >
        🙂
      </button>
      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Close emoji picker"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute left-0 top-[calc(100%+6px)] z-20 grid w-64 grid-cols-8 gap-1 rounded-xl border border-mint bg-white p-2 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)]">
            {EMOJI_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handlePick(emoji)}
                className="rounded-md p-1 text-base transition-colors hover:bg-mint/15"
              >
                {emoji}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
