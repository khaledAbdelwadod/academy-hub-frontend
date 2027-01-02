/** The "⋮" menu of a dark card: a round button and, when open, its list of actions. */

import { useRef, useState } from "react";
import type { ReactElement, RefObject } from "react";

import { useDismissLayer } from "../../hooks/useDismissLayer";
import { DARK_FOCUS_RING_CLASS } from "./darkGlass";

export interface CardMenuItem {
  label: string;
  onSelect: () => void;
  isDanger?: boolean;
}

interface MenuListProps {
  items: CardMenuItem[];
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

/** The open list. It closes on Esc (focus returns to the button), a press outside or focus leaving. */
function MenuList({ items, triggerRef, onClose }: MenuListProps): ReactElement {
  const layerRef = useRef<HTMLDivElement>(null);
  useDismissLayer({
    layerRef,
    triggerRef,
    onDismiss: (reason) => {
      if (reason === "escape") triggerRef.current?.focus();
      onClose();
    },
  });

  return (
    <div
      ref={layerRef}
      className="absolute end-0 top-[calc(100%+4px)] w-44 overflow-hidden rounded-xl border border-white/15 bg-neutral-900 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.6)]"
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => {
            // Focus goes back to the button before the item disappears, so the keyboard keeps its place.
            triggerRef.current?.focus();
            onClose();
            item.onSelect();
          }}
          className={`block min-h-11 w-full px-4 text-start text-sm font-bold hover:bg-white/10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white ${
            item.isDanger ? "text-red-300" : "text-white"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

interface CardMenuProps {
  /** The button's spoken name, e.g. "Actions for Omar". */
  label: string;
  items: CardMenuItem[];
  /** The button's id, for a page that puts the focus back on it. */
  id?: string;
}

/**
 * The button and, when open, its menu. The card holding it should raise itself while the menu is open
 * (`has-[[aria-expanded=true]]:z-20`), or the menu slides under the next card.
 *
 * @param props - The button's name and the actions.
 * @returns The menu.
 */
export function CardMenu({ label, items, id }: CardMenuProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-label={label}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className={`flex size-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white ${DARK_FOCUS_RING_CLASS}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-5" aria-hidden="true">
          <circle cx="10" cy="4" r="1.6" />
          <circle cx="10" cy="10" r="1.6" />
          <circle cx="10" cy="16" r="1.6" />
        </svg>
      </button>

      {isOpen && <MenuList items={items} triggerRef={triggerRef} onClose={() => setIsOpen(false)} />}
    </div>
  );
}
