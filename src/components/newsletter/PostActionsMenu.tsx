/** A compact "..." menu for a post's own actions - matches the row-action kebab used elsewhere. */

import { useState } from "react";
import type { ReactElement } from "react";

import type { FeedSurface } from "./feedSurface";

interface PostActionsMenuProps {
  /** What the post sits on: "video" is the light look, "card" the Home card's dark glass. */
  surface: FeedSurface;
  onEdit: () => void;
  onDelete: () => void;
}

/** The colours of the "..." button, the menu and its two items for each surface. */
const MENU_TONE: Record<FeedSurface, { trigger: string; menu: string; edit: string; remove: string }> = {
  video: {
    trigger: "text-black/60 hover:bg-mint/15 hover:text-black",
    menu: "border-mint bg-white/40",
    edit: "text-black/80 hover:bg-mint/15 hover:text-black",
    remove: "text-red-500 hover:bg-red-50",
  },
  card: {
    trigger:
      "text-white/70 hover:bg-white/10 hover:text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white",
    menu: "border-white/15 bg-neutral-900",
    edit: "text-white hover:bg-white/10 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-white",
    remove:
      "text-red-300 hover:bg-red-500/15 focus-visible:outline-3 focus-visible:-outline-offset-2 focus-visible:outline-white",
  },
};

/**
 * The "..." button of a post and the menu it opens: Edit and Delete.
 *
 * @param props - What the post sits on, and what Edit and Delete do.
 * @returns The button and, when open, the menu.
 */
export function PostActionsMenu({ surface, onEdit, onDelete }: PostActionsMenuProps): ReactElement {
  const [open, setOpen] = useState(false);
  const tone = MENU_TONE[surface];

  return (
    <div className="relative inline-block">
      <button
        type="button"
        aria-label="Post actions"
        onClick={() => setOpen((current) => !current)}
        className={`flex size-8 items-center justify-center rounded-lg transition-colors ${tone.trigger}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-4">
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
          <div
            className={`absolute right-0 top-[calc(100%+6px)] z-20 w-36 overflow-hidden rounded-xl border shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)] ${tone.menu}`}
          >
            <button
              type="button"
              onClick={() => {
                onEdit();
                setOpen(false);
              }}
              className={`block w-full px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wide transition-colors ${tone.edit}`}
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => {
                onDelete();
                setOpen(false);
              }}
              className={`block w-full px-3.5 py-2.5 text-left text-xs font-bold uppercase tracking-wide transition-colors ${tone.remove}`}
            >
              Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}
