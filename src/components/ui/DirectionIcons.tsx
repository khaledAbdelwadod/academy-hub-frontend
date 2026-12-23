/** Left/right chevrons and a back arrow. They mirror automatically in right-to-left languages. */

import type { ReactElement } from "react";

import { LineIcon } from "./LineIcon";

const MIRROR_IN_RTL = "rtl:-scale-x-100";

interface DirectionIconProps {
  /** Tailwind size classes. */
  className?: string;
}

/** A "<" chevron: points toward the start of the line (left in English, right in Arabic). */
export function ChevronStartIcon({ className = "size-5" }: DirectionIconProps): ReactElement {
  return (
    <LineIcon className={`${className} ${MIRROR_IN_RTL}`}>
      <path d="M15 5l-7 7 7 7" />
    </LineIcon>
  );
}

/** A ">" chevron: points toward the end of the line (right in English, left in Arabic). */
export function ChevronEndIcon({ className = "size-5" }: DirectionIconProps): ReactElement {
  return (
    <LineIcon className={`${className} ${MIRROR_IN_RTL}`}>
      <path d="M9 5l7 7-7 7" />
    </LineIcon>
  );
}

/** An arrow pointing toward the start of the line, used as the "back" symbol. */
export function ArrowBackIcon({ className = "size-5" }: DirectionIconProps): ReactElement {
  return (
    <LineIcon className={`${className} ${MIRROR_IN_RTL}`}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </LineIcon>
  );
}
