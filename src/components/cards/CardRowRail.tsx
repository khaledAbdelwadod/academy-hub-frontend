/** The fixed rail at the start edge of the card row: the academy's logo and the button that lists the windows. */

import { useId, useRef, useState } from "react";
import type { ReactElement, Ref } from "react";

import { logger } from "../../utils/logger";
import { DARK_GLASS_CLASS, DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";
import { LineIcon } from "../ui/LineIcon";
import { ROUND_ICON_BUTTON_DARK_CLASS } from "../ui/roundIconButton";
import { WindowMenu } from "./WindowMenu";
import type { WindowMenuEntry } from "./WindowMenu";

/** The academy whose logo heads the rail. */
export interface RailAcademy {
  name: string;
  logo: string | null;
}

/**
 * 52 px wide on phones and tablets, 72 px from `lg`. While the menu is open the rail is lifted above the
 * top bar, so the list is never drawn under it.
 */
const RAIL_CLASS =
  "relative z-10 flex w-13 shrink-0 flex-col items-center gap-2 border-e border-white/15 pt-1.5 " +
  `has-[[aria-expanded=true]]:z-30 lg:w-18 ${DARK_GLASS_FILL_CLASS}`;

const LOGO_CIRCLE_CLASS = `${DARK_GLASS_CLASS} flex size-10 shrink-0 items-center justify-center rounded-full lg:size-12`;

/**
 * The academy's logo, or its first letter when it has no logo. The logo keeps a white disc behind it,
 * because an uploaded logo may be dark and would vanish on the glass. Its accessible name is the academy's.
 */
function AcademyLogo({ academy }: { academy: RailAcademy }): ReactElement {
  if (academy.logo) {
    return (
      <span className={`${LOGO_CIRCLE_CLASS} p-0.5`}>
        <img src={academy.logo} alt={academy.name} className="size-full rounded-full bg-white object-contain p-px" />
      </span>
    );
  }

  return (
    <span role="img" aria-label={academy.name} className={`${LOGO_CIRCLE_CLASS} text-lg font-semibold text-white`}>
      {academy.name.charAt(0)}
    </span>
  );
}

interface CardRowRailProps {
  /** Lets the row treat the arrow keys pressed on the rail like those pressed on the windows. */
  ref: Ref<HTMLElement>;
  /** Null on www, where the rail holds only the menu button. */
  academy: RailAcademy | null;
  windows: WindowMenuEntry[];
  currentIndex: number;
  onJump: (index: number) => void;
}

/**
 * The rail. It stands outside the sliding row, so it stays still while the windows move.
 *
 * @param props - The academy, the windows, the one in view, and what jumping to one does.
 * @returns The rail with its menu.
 */
export function CardRowRail({ ref, academy, windows, currentIndex, onJump }: CardRowRailProps): ReactElement {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  function handleChoose(index: number): void {
    logger.debug("Jumping to a window from the menu", { windowId: windows[index]?.id });
    setIsMenuOpen(false);
    buttonRef.current?.focus({ preventScroll: true });
    onJump(index);
  }

  return (
    <nav ref={ref} aria-label="Windows" className={RAIL_CLASS}>
      {academy && (
        <div className="flex h-14 items-center">
          <AcademyLogo academy={academy} />
        </div>
      )}
      <div className="relative">
        <button
          ref={buttonRef}
          type="button"
          aria-label="Windows"
          aria-haspopup="menu"
          aria-expanded={isMenuOpen}
          aria-controls={isMenuOpen ? menuId : undefined}
          onClick={() => setIsMenuOpen((isOpen) => !isOpen)}
          className={ROUND_ICON_BUTTON_DARK_CLASS}
        >
          <LineIcon>
            <path d="M4 7h16M4 12h16M4 17h16" />
          </LineIcon>
        </button>
        {isMenuOpen && (
          <WindowMenu
            id={menuId}
            windows={windows}
            currentIndex={currentIndex}
            triggerRef={buttonRef}
            onChoose={handleChoose}
            onClose={() => setIsMenuOpen(false)}
          />
        )}
      </div>
    </nav>
  );
}
