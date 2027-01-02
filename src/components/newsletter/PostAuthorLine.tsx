/** A post's top line: the author's picture and name, the time, and whatever tag follows it. */

import type { ReactElement, ReactNode } from "react";

import type { Post } from "../../api/newsletterApi";
import { formatPostDateTime } from "../../utils/postFormatting";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { PersonAvatar } from "./PersonAvatar";

interface PostAuthorLineProps {
  post: Pick<Post, "author_first_name" | "author_last_name" | "author_avatar" | "created_at">;
  /** True when the line is on the first screen, so the picture loads at once. */
  isEager: boolean;
  /** Shown after the time: the audience tag. */
  children?: ReactNode;
}

/**
 * The line.
 *
 * @param props - The post's author and time, whether to load the picture at once, and the tag.
 * @returns The picture with the name and time beside it.
 */
export function PostAuthorLine({ post, isEager, children }: PostAuthorLineProps): ReactElement {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <PersonAvatar
        avatarUrl={post.author_avatar}
        firstName={post.author_first_name}
        lastName={post.author_last_name}
        isEager={isEager}
      />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white [overflow-wrap:anywhere]">
          <bdi>
            {post.author_first_name} {post.author_last_name}
          </bdi>
        </p>
        <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs ${DARK_MUTED_TEXT_CLASS}`}>
          <time dateTime={post.created_at}>{formatPostDateTime(post.created_at)}</time>
          {children}
        </p>
      </div>
    </div>
  );
}
