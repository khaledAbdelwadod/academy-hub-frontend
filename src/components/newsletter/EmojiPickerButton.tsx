/** The composer's emoji button: opens a small grid of emoji and hands the chosen one back. */

import { useState } from "react";
import type { ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { TOOL_BUTTON_CLASS } from "./composerStyles";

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
        aria-expanded={isOpen}
        title="Add emoji"
        className={`${TOOL_BUTTON_CLASS} text-sm`}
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
          {/* Lined up with the start of the tools row (two 32 px buttons and their gaps back), so it stays on a phone's screen. */}
          <div className="absolute -start-20 top-[calc(100%+6px)] z-20 grid w-64 grid-cols-8 gap-1 rounded-xl border border-white/15 bg-neutral-900 p-2 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.6)]">
            {EMOJI_OPTIONS.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => handlePick(emoji)}
                className={`rounded-md p-1 text-base transition-colors hover:bg-white/10 ${DARK_FOCUS_RING_CLASS}`}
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
