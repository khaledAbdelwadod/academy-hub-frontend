/** Which floating layer under a post is open (the reaction bar or the counts panel), and how it closes. */

import { useState } from "react";
import type { RefObject } from "react";

import type { DismissReason } from "../../hooks/useDismissLayer";

/** The two layers that float over a post. Only one is open at a time. */
export type ReactionLayer = "picker" | "summary";

/** The buttons that open the two layers; the layer that closes gives focus back to its own button. */
interface LayerOpeners {
  /** The React button, which opens the bar. */
  reactButtonRef: RefObject<HTMLButtonElement | null>;
  /** The summary button, which opens the counts panel. */
  summaryButtonRef: RefObject<HTMLButtonElement | null>;
}

interface ReactionLayers {
  /** The layer that is open, or null. */
  openLayer: ReactionLayer | null;
  /** Open a layer, or close it when it is the one already open (which also closes the other one). */
  toggle: (layer: ReactionLayer) => void;
  /** Close because of a dismissal; Esc gives focus back to the button that opened the layer, the others leave it. */
  dismiss: (reason: DismissReason) => void;
  /** Close and give focus back to the button that opened the layer (after a pick or the close button). */
  closeAndRefocus: () => void;
  /** Close without touching focus (another control of the line was pressed). */
  close: () => void;
}

/**
 * Keep track of the open layer of a post's reaction line.
 *
 * @param openers - The two buttons that open the layers.
 * @returns The open layer and the ways to open and close it.
 */
export function useReactionLayers({ reactButtonRef, summaryButtonRef }: LayerOpeners): ReactionLayers {
  const [openLayer, setOpenLayer] = useState<ReactionLayer | null>(null);

  function refocusOpener(): void {
    const opener = openLayer === "summary" ? summaryButtonRef : reactButtonRef;
    // The layer covers the post's text; the button is where the member was, so scrolling to it is not wanted.
    opener.current?.focus({ preventScroll: true });
  }

  function toggle(layer: ReactionLayer): void {
    setOpenLayer((current) => (current === layer ? null : layer));
  }

  function dismiss(reason: DismissReason): void {
    if (reason === "escape") refocusOpener();
    setOpenLayer(null);
  }

  function closeAndRefocus(): void {
    refocusOpener();
    setOpenLayer(null);
  }

  return { openLayer, toggle, dismiss, closeAndRefocus, close: () => setOpenLayer(null) };
}
