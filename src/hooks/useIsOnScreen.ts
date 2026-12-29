/** Whether an element is on screen, for videos that should only play while they can be seen. */

import { useEffect, useState } from "react";
import type { RefObject } from "react";

/** How much of the element must be in view to count as on screen. */
const VISIBLE_SHARE = 0.25;

/**
 * Watch an element with an `IntersectionObserver`, which also counts the clipping of the card row and of a
 * window's own scrolling.
 *
 * @param ref - The element. It must be there when the component mounts.
 * @returns True while at least a quarter of it is in view; false until first measured.
 */
export function useIsOnScreen(ref: RefObject<Element | null>): boolean {
  const [isOnScreen, setIsOnScreen] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        // The last entry is the newest state when several arrive together.
        const entry = entries[entries.length - 1];
        if (entry) setIsOnScreen(entry.isIntersecting && entry.intersectionRatio >= VISIBLE_SHARE);
      },
      { threshold: [0, VISIBLE_SHARE] },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return isOnScreen;
}
