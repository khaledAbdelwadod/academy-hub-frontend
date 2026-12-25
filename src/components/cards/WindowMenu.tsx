/** The drop-down list of every window of the card row, opened by the rail's menu button. */

import { useEffect, useRef } from "react";
import type { KeyboardEvent, ReactElement, ReactNode, RefObject } from "react";

import { useDismissLayer } from "../../hooks/useDismissLayer";
import type { DismissReason } from "../../hooks/useDismissLayer";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";

/** One window as the list shows it. */
export interface WindowMenuEntry {
  id: string;
  /** The window's name. */
  label: string;
  icon: ReactNode;
}

interface WindowMenuProps {
  /** The list's element id, which the menu button points at. */
  id: string;
  windows: WindowMenuEntry[];
  /** The window now in view: it is marked, and keyboard focus starts on it. */
  currentIndex: number;
  triggerRef: RefObject<HTMLButtonElement | null>;
  onChoose: (index: number) => void;
  onClose: () => void;
}

/**
 * The list is solid near-black with no blur: it opens from inside the blurred rail, where a blur of its own
 * could not see the window behind it. It opens beside the rail, toward the content (the right in English,
 * the left in Arabic).
 */
const MENU_CLASS =
  "absolute start-[calc(100%+0.5rem)] top-0 flex max-h-[70dvh] w-[min(16rem,calc(100vw-4.5rem))] flex-col gap-1 " +
  "overflow-y-auto overscroll-contain rounded-2xl border border-white/15 bg-neutral-950/95 p-2 text-white " +
  "shadow-[0_16px_48px_-8px_rgba(0,0,0,0.7)]";

const ITEM_CLASS =
  "flex min-h-11 w-full shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-start text-base font-medium " +
  `transition-colors hover:bg-white/10 aria-[current=true]:bg-mint/25 ${DARK_FOCUS_RING_CLASS} focus-visible:-outline-offset-3`;

/** The item an Up, Down, Home or End press moves to, wrapping round at both ends; null for any other press. */
function targetIndex(pressed: string, from: number, count: number): number | null {
  if (pressed === "ArrowDown") return (from + 1) % count;
  if (pressed === "ArrowUp") return (from - 1 + count) % count;
  if (pressed === "Home") return 0;
  if (pressed === "End") return count - 1;
  return null;
}

/**
 * A menu of the windows: Up/Down/Home/End move through it, Enter or a press chooses, and Esc, a press
 * outside or Tab closes it. It is mounted only while open.
 *
 * @param props - The windows, the one in view, the menu button, and what choosing and closing do.
 * @returns The menu.
 */
export function WindowMenu({
  id,
  windows,
  currentIndex,
  triggerRef,
  onChoose,
  onClose,
}: WindowMenuProps): ReactElement {
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const startIndexRef = useRef(currentIndex);

  useEffect(() => {
    itemRefs.current[startIndexRef.current]?.focus();
  }, []);

  useDismissLayer({
    layerRef: menuRef,
    triggerRef,
    onDismiss: (reason: DismissReason) => {
      onClose();
      if (reason === "escape") triggerRef.current?.focus();
    },
  });

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const { key: pressed } = event;
    // Tab leaves the menu from its button, so focus carries on to the control after it.
    if (pressed === "Tab") {
      triggerRef.current?.focus();
      onClose();
      return;
    }
    // Left/Right would otherwise move the row behind the open menu.
    if (pressed === "ArrowLeft" || pressed === "ArrowRight") {
      event.preventDefault();
      return;
    }
    const from = itemRefs.current.findIndex((item) => item === event.target);
    const next = targetIndex(pressed, from, windows.length);
    if (next === null) return;
    event.preventDefault();
    itemRefs.current[next]?.focus();
  }

  return (
    <div ref={menuRef} id={id} role="menu" aria-label="Windows" onKeyDown={handleKeyDown} className={MENU_CLASS}>
      {windows.map((entry, index) => (
        <button
          key={entry.id}
          ref={(element) => {
            itemRefs.current[index] = element;
          }}
          type="button"
          role="menuitem"
          tabIndex={-1}
          aria-current={index === currentIndex ? "true" : undefined}
          onClick={() => onChoose(index)}
          className={ITEM_CLASS}
        >
          {entry.icon}
          <span className="min-w-0 [overflow-wrap:anywhere]">{entry.label}</span>
        </button>
      ))}
    </div>
  );
}
