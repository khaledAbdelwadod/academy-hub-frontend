/** The head of the side rail and of its expanded sidebar: the academy's logo over the ☰ button. */

import type { ReactElement, Ref } from "react";

import { DARK_GLASS_CLASS } from "../ui/darkGlass";
import { FadeInImage } from "../ui/FadeInImage";
import { LineIcon } from "../ui/LineIcon";
import { ROUND_ICON_BUTTON_DARK_CLASS } from "../ui/roundIconButton";
import type { RailAcademy } from "./railTypes";

const LOGO_CIRCLE_CLASS = `${DARK_GLASS_CLASS} flex size-10 shrink-0 items-center justify-center rounded-full lg:size-12`;

/**
 * The academy's logo, or its first letter when it has no logo. The logo keeps a white disc behind it,
 * because an uploaded logo may be dark and would vanish on the glass. Its accessible name is the academy's.
 */
function AcademyLogo({ academy }: { academy: RailAcademy }): ReactElement {
  if (academy.logo) {
    return (
      <span className={`${LOGO_CIRCLE_CLASS} p-0.5`}>
        <FadeInImage
          src={academy.logo}
          alt={academy.name}
          isEager
          frameClassName="size-full rounded-full"
          placeholderClassName="bg-neutral-800"
          className="size-full rounded-full bg-white object-contain p-px"
        />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={academy.name}
      className={`${LOGO_CIRCLE_CLASS} text-lg font-semibold text-white`}
    >
      {academy.name.charAt(0)}
    </span>
  );
}

interface RailTopProps {
  /** Null on www, where there is only the ☰ button. */
  academy: RailAcademy | null;
  isExpanded: boolean;
  /** The id of the sidebar the button opens and closes. */
  sidebarId: string;
  buttonRef?: Ref<HTMLButtonElement>;
  /** Dims the button and ignores presses; it stays focusable. */
  isDisabled?: boolean;
  onToggle: () => void;
}

/**
 * The logo and the ☰ button. The rail and the sidebar both draw it, at the same place, so the button seems
 * to stay put while the sidebar slides out.
 *
 * @param props - The academy, whether the sidebar is expanded, its id, whether ☰ is off, and what it does.
 * @returns The logo and the button.
 */
export function RailTop({
  academy,
  isExpanded,
  sidebarId,
  buttonRef,
  isDisabled = false,
  onToggle,
}: RailTopProps): ReactElement {
  return (
    <div className="flex w-full shrink-0 flex-col items-center gap-2 pt-1.5">
      {academy && (
        <div className="flex h-14 items-center">
          <AcademyLogo academy={academy} />
        </div>
      )}
      <button
        ref={buttonRef}
        type="button"
        aria-label="Windows"
        aria-haspopup="dialog"
        aria-expanded={isExpanded}
        aria-controls={sidebarId}
        aria-disabled={isDisabled || undefined}
        onClick={() => !isDisabled && onToggle()}
        className={`${ROUND_ICON_BUTTON_DARK_CLASS} aria-disabled:cursor-default aria-disabled:opacity-35`}
      >
        <LineIcon>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </LineIcon>
      </button>
    </div>
  );
}
