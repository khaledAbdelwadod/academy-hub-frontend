/** The top of the viewer: the close button, and the author's name and the time of the post. */

import type { ReactElement } from "react";

import type { Post } from "../../../api/newsletterApi";
import { formatPostDateTime } from "../../../utils/postFormatting";
import { LineIcon } from "../../ui/LineIcon";
import { ROUND_ICON_BUTTON_CLASS } from "../../ui/roundIconButton";
import { PersonAvatar } from "../PersonAvatar";

/**
 * Where the close button sits. On a wide screen it is over the dark background, where the usual dark green
 * focus ring is hard to see, so the ring is white there (`!` makes it win over the shared button class).
 */
const CLOSE_BUTTON_CLASS =
  "absolute start-2 top-2 z-10 lg:start-4 lg:top-4 lg:focus-visible:outline-white!";

/** What the author line needs of a post. */
export type ViewerHeaderPost = Pick<Post, "author_first_name" | "author_last_name" | "author_avatar" | "created_at">;

interface ViewerHeaderProps {
  post: ViewerHeaderPost;
  onClose: () => void;
  /** Grid placement classes from the viewer (the panel's column on a wide screen). */
  className: string;
}

/**
 * The close button and the author line. The button is positioned against the viewer itself: at the top
 * start of the sheet on a phone, where the bar leaves room for it (`ps-16`), and at the top start corner of
 * the screen over the dark background on a wide screen. The bar is the panel's first row there.
 *
 * @param props - The post, the close action and the placement.
 * @returns The button and the bar.
 */
export function ViewerHeader({ post, onClose, className }: ViewerHeaderProps): ReactElement {
  return (
    <>
      <button
        type="button"
        aria-label="Close post"
        onClick={onClose}
        className={`${CLOSE_BUTTON_CLASS} ${ROUND_ICON_BUTTON_CLASS}`}
      >
        <LineIcon>
          <path d="M6 6l12 12M18 6L6 18" />
        </LineIcon>
      </button>

      <header
        className={`flex min-h-[3.75rem] shrink-0 items-center gap-2.5 border-b border-mint bg-white py-2 pe-3 ps-16 lg:ps-4 ${className}`}
      >
        <PersonAvatar
          avatarUrl={post.author_avatar}
          firstName={post.author_first_name}
          lastName={post.author_last_name}
          isEager
        />
        <div className="min-w-0">
          {/* `dir="auto"`, so a long name is cut at its end; it stays beside the picture on a right-to-left page. */}
          <p dir="auto" className="truncate text-sm font-semibold text-black rtl:text-right">
            {post.author_first_name} {post.author_last_name}
          </p>
          <p className="text-xs text-black/40">
            <time dateTime={post.created_at}>{formatPostDateTime(post.created_at)}</time>
          </p>
        </div>
      </header>
    </>
  );
}
