/** The full-screen viewer for someone who is not a member: the post, its media and counts, nothing to press. */

import type { ReactElement } from "react";

import type { VisitorPost } from "../../../api/visitorPostApi";
import { PostBodyText } from "../PostBodyText";
import { PostCounts } from "../PostCounts";
import type { ViewerStart } from "./usePostViewer";
import { ViewerFrame } from "./ViewerFrame";

interface ReadOnlyPostViewerProps {
  post: VisitorPost;
  /** Which picture or video to start on. */
  start: ViewerStart;
  onClose: () => void;
}

/**
 * The visitors' viewer. It loads no comments: the server only gives members those.
 *
 * @param props - The post, where to start, and the close action.
 * @returns The dialog.
 */
export function ReadOnlyPostViewer({ post, start, onClose }: ReadOnlyPostViewerProps): ReactElement {
  return (
    <ViewerFrame post={post} media={post.media} startMediaId={start.mediaId} onClose={onClose}>
      <PostBodyText body={post.body} className="text-base leading-relaxed text-black/80 [overflow-wrap:anywhere]" />
      <PostCounts post={post} className="border-mint text-black/60" />
    </ViewerFrame>
  );
}
