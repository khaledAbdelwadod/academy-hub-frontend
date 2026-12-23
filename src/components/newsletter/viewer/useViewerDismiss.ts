/** The ways of closing the viewer that are not a button inside it: Esc, the browser's close request, and the dark background. */

import { useCallback, useRef } from "react";
import type { MouseEvent, PointerEvent, SyntheticEvent } from "react";

import { useEscapeKey } from "../../../hooks/useEscapeKey";
import { isBackdropTarget, isWideViewer } from "./viewerLayout";

/** The handlers that go on the viewer's `<dialog>` element. */
interface ViewerDismissHandlers {
  onCancel: (event: SyntheticEvent<HTMLDialogElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  onClick: (event: MouseEvent<HTMLElement>) => void;
}

/**
 * Close the viewer on a request that does not come from one of its buttons.
 *
 * - Esc closes it, unless something earlier handled the key (an open reaction layer takes it first). The key
 *   is cancelled here, so the browser's own "close the dialog" for Esc does not also run.
 * - A close request that is not the Esc key (the Android Back gesture) arrives as the dialog's `cancel`
 *   event. The browser would close the dialog by itself; that is cancelled so the viewer closes through the
 *   history entry instead (see `usePostViewer`).
 * - A press on the dark background outside the picture and the panel closes it, on a wide screen only: a
 *   phone's sheet has no background, and a stray tap on the dark margin of a picture must not close it. The
 *   press has to start and end on the background, so selecting text in the panel and letting go over the
 *   background does not close it.
 *
 * @param onClose - Called to close the viewer.
 * @returns The handlers for the dialog element.
 */
export function useViewerDismiss(onClose: () => void): ViewerDismissHandlers {
  const startedOnBackdrop = useRef(false);

  const handleEscape = useCallback(
    (event: KeyboardEvent) => {
      event.preventDefault();
      onClose();
    },
    [onClose],
  );
  useEscapeKey(handleEscape, true);

  return {
    onCancel: (event) => {
      event.preventDefault();
      onClose();
    },
    onPointerDown: (event) => {
      startedOnBackdrop.current = isWideViewer() && isBackdropTarget(event.target);
    },
    onClick: (event) => {
      const isBackdropPress = startedOnBackdrop.current && isBackdropTarget(event.target);
      startedOnBackdrop.current = false;
      if (isBackdropPress) onClose();
    },
  };
}
