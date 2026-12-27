/** The rail's column of window icons, one button per window. */

import { useEffect, useRef } from "react";
import type { ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import type { RailWindow } from "./railTypes";

/** It takes the height left under the ☰ button and scrolls inside it when the icons do not all fit. */
const LIST_CLASS =
  "mt-2 flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto overscroll-contain pb-2 " +
  "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";

const ICON_BUTTON_CLASS =
  "flex size-11 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 " +
  `aria-[current=true]:bg-mint/25 ${DARK_FOCUS_RING_CLASS} focus-visible:-outline-offset-3 ` +
  "aria-disabled:cursor-default aria-disabled:opacity-35 aria-disabled:hover:bg-transparent";

interface RailIconListProps {
  windows: RailWindow[];
  /** The window now in view: it is highlighted and kept visible in the column. */
  currentIndex: number;
  /** True while the row is held on one window: the other icons stay focusable but do nothing. */
  isLocked: boolean;
  onJump: (index: number) => void;
}

/**
 * The window icons. Pressing one slides the row to that window.
 *
 * @param props - The windows, the one in view, whether the row is locked, and what jumping to one does.
 * @returns The list of icon buttons.
 */
export function RailIconList({
  windows,
  currentIndex,
  isLocked,
  onJump,
}: RailIconListProps): ReactElement {
  const listRef = useRef<HTMLUListElement>(null);

  // On a short screen the column scrolls, so follow the window in view.
  useEffect(() => {
    listRef.current?.children[currentIndex]?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [currentIndex]);

  return (
    <ul ref={listRef} role="list" className={LIST_CLASS}>
      {windows.map((entry, index) => (
        <li key={entry.id} className="shrink-0">
          <button
            type="button"
            aria-label={entry.title}
            title={entry.title}
            aria-current={index === currentIndex ? "true" : undefined}
            aria-disabled={(isLocked && index !== currentIndex) || undefined}
            onClick={() => onJump(index)}
            className={ICON_BUTTON_CLASS}
          >
            {entry.icon}
          </button>
        </li>
      ))}
    </ul>
  );
}
