/**
 * The full-screen viewer of one post (decision 0021): opened from a post's picture or comments button, it
 * shows the post over everything, like Facebook's. Below 1024 px wide it is a full-screen sheet; from 1024 px
 * it is a dark photo viewer with the media on one side and a panel on the other.
 */

import { useRef } from "react";
import type { ReactElement } from "react";

import type { Post } from "../../../api/newsletterApi";
import { PostViewerCommentBox } from "./PostViewerCommentBox";
import { PostViewerComments } from "./PostViewerComments";
import { PostViewerPost } from "./PostViewerPost";
import { usePostComments } from "./usePostComments";
import type { ViewerStart } from "./usePostViewer";
import { useRevealComments } from "./useRevealComments";
import { useViewerReaction } from "./useViewerReaction";
import { ViewerFrame } from "./ViewerFrame";

interface PostViewerProps {
  subdomain: string;
  /** The post as the feed has it now: reactions and the comment count follow the feed. */
  post: Post;
  currentUserId: number;
  /** Whether the current viewer is the academy's active manager (can delete anyone's comment). */
  isManager: boolean;
  /** Where to start: on which picture, and whether the comments come first. */
  start: ViewerStart;
  /** Called with the changed post (a new reaction, a new comment count) so the feed shows it too. */
  onPostChanged: (updated: Post) => void;
  /** Called to close the viewer (X, Esc, the browser's Back, a press on the dark background). */
  onClose: () => void;
}

/**
 * The members' viewer: the post with its reactions, its comments and the comment box.
 *
 * @param props - The post, the viewer's identity, where to start, and the two callbacks.
 * @returns The dialog.
 */
export function PostViewer({
  subdomain,
  post,
  currentUserId,
  isManager,
  start,
  onPostChanged,
  onClose,
}: PostViewerProps): ReactElement {
  const commentsRef = useRef<HTMLElement>(null);
  const commentInputRef = useRef<HTMLInputElement>(null);
  const comments = usePostComments({ subdomain, post, onPostChanged });
  const reaction = useViewerReaction({ subdomain, post, onChanged: onPostChanged });
  const showComments = useRevealComments(commentsRef, commentInputRef, start.showComments);

  return (
    <ViewerFrame
      post={post}
      media={post.media}
      startMediaId={start.mediaId}
      onClose={onClose}
      renderFooter={(panelClassName) => (
        <PostViewerCommentBox
          onSubmit={comments.add}
          error={comments.actionError}
          className={`lg:row-start-3 ${panelClassName}`}
          inputRef={commentInputRef}
        />
      )}
    >
      <PostViewerPost post={post} error={reaction.error} onReact={reaction.react} onShowComments={showComments} />
      <PostViewerComments
        ref={commentsRef}
        comments={comments}
        currentUserId={currentUserId}
        isManager={isManager}
        fillsPhoneScreen={start.showComments}
      />
    </ViewerFrame>
  );
}
