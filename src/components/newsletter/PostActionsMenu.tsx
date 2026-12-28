/** A compact "..." menu for a post's own actions - matches the row-action kebab used elsewhere. */

import { useState } from "react";
import type { ReactElement } from "react";

const ITEM_CLASS =
  "block w-full px-3.5 py-2.5 text-start text-xs font-bold uppercase tracking-wide transition-colors " +
  "focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-white";

interface PostActionsMenuProps {
  onEdit: () => void;
  onDelete: () => void;
}

/**
 * The "..." button of a post and the menu it opens: Edit and Delete.
 *
 * @param props - What Edit and Delete do.
 * @returns The button and, when open, the menu.
 */
export function PostActionsMenu({ onEdit, onDelete }: PostActionsMenuProps): ReactElement {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block shrink-0">
      <button
        type="button"
        aria-label="Post actions"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex size-8 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-4">
          <circle cx="10" cy="4" r="1.6" />
          <circle cx="10" cy="10" r="1.6" />
          <circle cx="10" cy="16" r="1.6" />
        </svg>
      </button>

      {open && (
        <>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-10 cursor-default"
          />
          <div className="absolute end-0 top-[calc(100%+6px)] z-20 w-36 overflow-hidden rounded-xl border border-white/15 bg-neutral-900 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)]">
            <button
              type="button"
              onClick={() => {
                onEdit();
                setOpen(false);
              }}
              className={`${ITEM_CLASS} text-white hover:bg-white/10`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete();
                setOpen(false);
              }}
              className={`${ITEM_CLASS} text-red-300 hover:bg-red-500/15`}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}
