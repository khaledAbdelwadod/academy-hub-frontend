/** The expanded side rail: a sidebar over the content with each window's icon and name. */

import { useEffectEvent, useLayoutEffect, useRef } from "react";
import type { KeyboardEvent, MouseEvent, ReactElement, RefObject } from "react";

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";
import { RailTop } from "./RailTop";
import type { RailAcademy, RailWindow } from "./railTypes";

/** The panel: full height at the start edge (left in English, right in Arabic), never over 80 % of the screen. */
const PANEL_CLASS =
  "fixed inset-y-0 start-0 end-auto m-0 h-dvh max-h-none w-60 max-w-[80vw] overflow-hidden border-e " +
  `border-white/15 p-0 text-white ${DARK_GLASS_FILL_CLASS}`;

/**
 * Slides in from the start edge and back out, while the dim layer fades. `transition-discrete` keeps the
 * closing dialog on screen until the slide ends; a browser without it simply closes at once.
 */
const SLIDE_CLASS =
  "-translate-x-full rtl:translate-x-full open:translate-x-0 starting:open:-translate-x-full " +
  "starting:open:rtl:translate-x-full transition-[translate,overlay,display] transition-discrete duration-200 " +
  "motion-reduce:transition-none";

const DIM_CLASS =
  "backdrop:bg-black/50 backdrop:opacity-0 open:backdrop:opacity-100 starting:open:backdrop:opacity-0 " +
  "backdrop:transition-[opacity,overlay,display] backdrop:transition-discrete backdrop:duration-200 " +
  "motion-reduce:backdrop:transition-none";

const ROW_CLASS =
  "flex min-h-11 w-full items-center gap-3 rounded-xl px-3 py-2 text-start text-base font-medium " +
  `transition-colors hover:bg-white/10 aria-[current=true]:bg-mint/25 ${DARK_FOCUS_RING_CLASS} focus-visible:-outline-offset-3`;

/** The row an Up, Down, Home or End press moves to, wrapping round at both ends; null for any other press. */
function targetIndex(pressed: string, from: number, count: number): number | null {
  if (pressed === "ArrowDown") return (from + 1) % count;
  if (pressed === "ArrowUp") return (from - 1 + count) % count;
  if (pressed === "Home") return 0;
  if (pressed === "End") return count - 1;
  return null;
}

/** Keep Tab inside the sidebar: from its last button it goes to the first, and Shift + Tab the other way. */
function wrapTab(event: KeyboardEvent<HTMLDialogElement>): void {
  const buttons = event.currentTarget.querySelectorAll("button");
  const first = buttons[0];
  const last = buttons[buttons.length - 1];
  const [edge, next] = event.shiftKey ? [first, last] : [last, first];
  if (event.target !== edge) return;
  event.preventDefault();
  next?.focus();
}

interface RailSidebarProps {
  /** The sidebar's element id, which the ☰ button points at. */
  id: string;
  isOpen: boolean;
  academy: RailAcademy | null;
  windows: RailWindow[];
  /** The window now in view: it is marked, and keyboard focus starts on it. */
  currentIndex: number;
  /** The rail's ☰ button, which gets focus back when the sidebar closes. */
  triggerRef: RefObject<HTMLButtonElement | null>;
  onChoose: (index: number) => void;
  onClose: () => void;
}

/**
 * A modal sidebar of the windows. Up/Down/Home/End move between the rows; a row, ☰, Esc or a press on the
 * dim layer closes it. It stays mounted while closed, so that closing can be animated.
 *
 * @param props - Whether it is open, the academy, the windows, the one in view, the rail's ☰ button, and
 * what choosing and closing do.
 * @returns The dialog.
 */
export function RailSidebar(props: RailSidebarProps): ReactElement {
  const { id, isOpen, academy, windows, currentIndex, triggerRef, onChoose, onClose } = props;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const rowRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusCurrentRow = useEffectEvent(() => rowRefs.current[currentIndex]?.focus());

  // The browser's modal mode makes the page behind inert and draws the sidebar above everything.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
      focusCurrentRow();
    } else if (!isOpen && dialog.open) {
      dialog.close();
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, [isOpen, triggerRef]);

  function handleKeyDown(event: KeyboardEvent<HTMLDialogElement>): void {
    if (event.key === "Tab") {
      wrapTab(event);
      return;
    }
    const from = rowRefs.current.findIndex((row) => row === event.target);
    const next = from === -1 ? null : targetIndex(event.key, from, windows.length);
    if (next === null) return;
    event.preventDefault();
    rowRefs.current[next]?.focus();
  }

  /** The panel's content covers it completely, so a press whose target is the dialog itself is on the dim layer. */
  function handleClick(event: MouseEvent<HTMLDialogElement>): void {
    if (event.target === event.currentTarget) onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      id={id}
      aria-label="Windows"
      // The Left/Right keys of the card row stand down while an element marked like this is on the page.
      aria-modal={isOpen ? true : undefined}
      onKeyDown={handleKeyDown}
      onClick={handleClick}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClose={onClose}
      className={`${PANEL_CLASS} ${SLIDE_CLASS} ${DIM_CLASS}`}
    >
      <div className="flex h-full flex-col">
        <div className="w-13 shrink-0 lg:w-18">
          <RailTop academy={academy} isExpanded={isOpen} sidebarId={id} onToggle={onClose} />
        </div>
        <ul
          role="list"
          className="mt-2 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain px-2 pb-2"
        >
          {windows.map((entry, index) => (
            <li key={entry.id} className="shrink-0">
              <button
                ref={(element) => {
                  rowRefs.current[index] = element;
                }}
                type="button"
                aria-current={index === currentIndex ? "true" : undefined}
                onClick={() => onChoose(index)}
                className={ROW_CLASS}
              >
                {entry.icon}
                <span className="min-w-0 [overflow-wrap:anywhere]">{entry.label}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </dialog>
  );
}
