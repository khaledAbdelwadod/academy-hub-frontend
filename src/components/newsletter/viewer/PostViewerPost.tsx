/** The post itself inside the viewer: its text and the reactions line. */

import type { ReactElement } from "react";

import type { Post, ReactionType } from "../../../api/newsletterApi";
import { PostBodyText } from "../PostBodyText";
import { PostReactionBar } from "../PostReactionBar";

interface PostViewerPostProps {
  post: Post;
  /** Why the last reaction failed, or null. */
  error: string | null;
  onReact: (type: ReactionType) => void;
  /** The comments button on the reactions line: it brings the comments forward. */
  onShowComments: () => void;
}

/**
 * The post's text and, under it, the same reactions line as in the feed (the React button, the summary and
 * the comments button). The comments are already in the viewer, so the comments button here scrolls to them
 * on a phone and focuses the comment box on a wide screen.
 *
 * @param props - The post, the last error and the two actions.
 * @returns The text and the line.
 */
export function PostViewerPost({
  post,
  error,
  onReact,
  onShowComments,
}: PostViewerPostProps): ReactElement {
  return (
    <div>
      <PostBodyText
        body={post.body}
        className="text-base leading-relaxed text-black/80 [overflow-wrap:anywhere]"
      />
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-500">
          {error}
        </p>
      )}
      <PostReactionBar post={post} onReact={onReact} onOpenComments={onShowComments} />
    </div>
  );
}
