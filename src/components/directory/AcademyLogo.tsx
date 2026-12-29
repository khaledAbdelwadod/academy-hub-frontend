/** An academy's small square logo, or the first letter of its name when it has none. */

import type { ReactElement } from "react";

import { FadeInImage } from "../ui/FadeInImage";

const FRAME_CLASS = "size-12 shrink-0 overflow-hidden rounded-xl";

interface AcademyLogoProps {
  name: string;
  logo: string | null;
}

/**
 * The logo. It is decoration: the academy's name is always written beside it.
 *
 * @param props - The academy's name and logo URL.
 * @returns The square.
 */
export function AcademyLogo({ name, logo }: AcademyLogoProps): ReactElement {
  if (logo) {
    return <FadeInImage src={logo} alt="" frameClassName={FRAME_CLASS} className="size-full object-contain" />;
  }
  return (
    <span aria-hidden="true" className={`flex items-center justify-center bg-teal text-xl font-bold ${FRAME_CLASS}`}>
      {[...name][0]?.toUpperCase()}
    </span>
  );
}
