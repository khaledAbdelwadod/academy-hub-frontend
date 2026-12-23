/** Keeps the viewer's sheet exactly over the part of the screen the member can see, above the phone keyboard. */

import { useEffect } from "react";
import type { RefObject } from "react";

/** The CSS variables the sheet's classes read (`top-[var(--viewer-top,0px)]`, `h-[var(--viewer-height,100dvh)]`). */
const TOP_VARIABLE = "--viewer-top";
const HEIGHT_VARIABLE = "--viewer-height";

/**
 * Size and place the element to match the browser's visual viewport.
 *
 * When a phone's keyboard opens, most browsers do not shrink the page: they cover its bottom part, so a
 * bar fixed to the bottom of the page would sit behind the keyboard. The visual viewport is the part of the
 * page that is really visible, so following its height and its offset puts the bar just above the keyboard.
 * While the member has pinched in (scale above 1) the variables are cleared and the sheet covers the
 * screen as usual. The wide layout does not read the variables at all.
 *
 * @param elementRef - The full-screen element to fit.
 */
export function useVisualViewportFit(elementRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const element = elementRef.current;
    const viewport = window.visualViewport;
    if (!element || !viewport) return undefined;

    function clear(): void {
      element?.style.removeProperty(TOP_VARIABLE);
      element?.style.removeProperty(HEIGHT_VARIABLE);
    }

    function fit(): void {
      if (!element || !viewport) return;
      if (viewport.scale > 1) {
        clear();
        return;
      }
      element.style.setProperty(TOP_VARIABLE, `${viewport.offsetTop}px`);
      element.style.setProperty(HEIGHT_VARIABLE, `${viewport.height}px`);
    }

    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
      clear();
    };
  }, [elementRef]);
}
