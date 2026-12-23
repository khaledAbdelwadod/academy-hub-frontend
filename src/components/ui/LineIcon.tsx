/** A decorative 24 x 24 line icon: hidden from screen readers, drawn in the surrounding text colour. */

import type { ReactElement, ReactNode } from "react";

interface LineIconProps {
  /** Tailwind size classes, e.g. "size-5". */
  className?: string;
  /** The SVG shapes (paths, circles, rectangles) that make up the icon. */
  children: ReactNode;
}

/**
 * Wrap SVG shapes in the shared line-icon frame.
 *
 * @param props - Size classes and the shapes.
 * @returns The SVG.
 */
export function LineIcon({ className = "size-5", children }: LineIconProps): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}
