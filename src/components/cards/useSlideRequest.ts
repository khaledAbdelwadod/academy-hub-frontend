/** Carries out a request to slide the card row to a card, leaving an inner view first. */

import { useEffect, useEffectEvent, useRef } from "react";

import { logger } from "../../utils/logger";

/** A request to slide the row to a card; a new `token` makes a new request. */
export interface SlideRequest {
  index: number;
  token: string;
}

interface SlideRequestInput {
  slideTo: SlideRequest | null;
  /** True while the row is held on a card that shows an inner view. */
  isLocked: boolean;
  /** Leaves that inner view. */
  onLeave: (() => void) | undefined;
  centerOn: (index: number, smooth: boolean) => void;
}

/**
 * Slide the row when a new request arrives. The current card (and so the slot's edge) follows once the row
 * has come to rest.
 *
 * A request made while the row is locked (the warning strip's "View" pressed with the Account forms open)
 * closes the forms and then slides. A request that is already there when the row appears with the forms open
 * is an old one, brought back by the history, and is dropped.
 *
 * @param input - The request, whether the row is locked, how to leave the inner view and how to move.
 */
export function useSlideRequest({ slideTo, isLocked, onLeave, centerOn }: SlideRequestInput): void {
  const token = slideTo?.token ?? null;
  const index = slideTo?.index ?? null;
  const handledTokenRef = useRef(isLocked ? token : null);
  const leave = useEffectEvent(() => onLeave?.());

  useEffect(() => {
    if (token === null || index === null || handledTokenRef.current === token) return;
    if (isLocked) {
      // Runs again, and slides, once the inner view has closed and the row is free.
      logger.debug("Leaving the inner view to carry out a slide request");
      leave();
      return;
    }
    handledTokenRef.current = token;
    centerOn(index, true);
  }, [token, index, isLocked, centerOn]);
}
