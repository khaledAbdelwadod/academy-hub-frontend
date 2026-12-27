/** The fixed rail at the start edge of the card row: the logo, the ☰ button that expands it, and the window icons. */

import { useId, useRef, useState } from "react";
import type { ReactElement, Ref } from "react";

import { logger } from "../../utils/logger";
import { DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";
import { RailIconList } from "./RailIconList";
import { RailSidebar } from "./RailSidebar";
import { RailTop } from "./RailTop";
import type { RailAcademy, RailWindow } from "./railTypes";

/** 52 px wide on phones and tablets, 72 px from `lg`. */
const RAIL_CLASS = `relative z-10 flex min-h-0 w-13 shrink-0 flex-col border-e border-white/15 lg:w-18 ${DARK_GLASS_FILL_CLASS}`;

interface CardRowRailProps {
  /** Lets the row treat the arrow keys pressed on the rail like those pressed on the windows. */
  ref: Ref<HTMLElement>;
  /** Null on www, where the rail has no logo. */
  academy: RailAcademy | null;
  windows: RailWindow[];
  currentIndex: number;
  /** True while the row is held on one window: the ☰ button and the other windows' icons are then off. */
  isLocked: boolean;
  onJump: (index: number) => void;
}

/**
 * The rail. It stands outside the sliding row, so it stays still while the windows move.
 *
 * @param props - The academy, the windows, the one in view, whether the row is locked, and what jumping does.
 * @returns The rail with its icons and its sidebar.
 */
export function CardRowRail({
  ref,
  academy,
  windows,
  currentIndex,
  isLocked,
  onJump,
}: CardRowRailProps): ReactElement {
  const [isExpanded, setIsExpanded] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const sidebarId = useId();

  function jumpTo(index: number): void {
    logger.debug("Jumping to a window from the rail", { windowId: windows[index]?.id });
    onJump(index);
  }

  return (
    <nav ref={ref} aria-label="Windows" className={RAIL_CLASS}>
      <RailTop
        academy={academy}
        isExpanded={isExpanded}
        sidebarId={sidebarId}
        buttonRef={buttonRef}
        isDisabled={isLocked}
        onToggle={() => setIsExpanded(true)}
      />
      <RailIconList
        windows={windows}
        currentIndex={currentIndex}
        isLocked={isLocked}
        onJump={jumpTo}
      />
      <RailSidebar
        id={sidebarId}
        isOpen={isExpanded}
        academy={academy}
        windows={windows}
        currentIndex={currentIndex}
        triggerRef={buttonRef}
        onChoose={(index) => {
          setIsExpanded(false);
          jumpTo(index);
        }}
        onClose={() => setIsExpanded(false)}
      />
    </nav>
  );
}
