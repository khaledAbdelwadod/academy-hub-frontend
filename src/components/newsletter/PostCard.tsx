/** One newsletter post in the feed: text, pictures, videos and the reactions line - shared by the manager's
 * Newsletters page and the member-facing Academy Home feed. Pressing a picture or the comments button opens
 * the post in the full-screen viewer, where the comments are.
 */

import { useState } from "react";
import type { ReactElement } from "react";

import type { Post, PostDraft, ReactionType } from "../../api/newsletterApi";
import { deletePost, updatePost } from "../../api/newsletterApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { markAudienceHintsSeen } from "./audienceHints";
import { AudienceTag } from "./AudienceTag";
import { PostActionsMenu } from "./PostActionsMenu";
import { PostAuthorLine } from "./PostAuthorLine";
import { PostBodyText } from "./PostBodyText";
import { PostEditForm } from "./PostEditForm";
import { PostImageGallery } from "./PostImageGallery";
import { applyReaction } from "./postReaction";
import { PostReactionBar } from "./PostReactionBar";
import { PostViewer, usePostViewer } from "./viewer";

interface PostCardProps {
  subdomain: string;
  post: Post;
  currentUserId: number;
  /** Whether the current viewer is the academy's active manager (can moderate anyone's post/comment). */
  isManager: boolean;
  /** Whether the current viewer is a manager or admin: sees who the post is for and may change it. */
  canSetAudience: boolean;
  /** The post's box, which depends on what the feed sits on (see `postBox.ts`). */
  boxClassName: string;
  /** True for the post at the top of the feed: it is on the first screen, so its pictures load at once. */
  isFirst?: boolean;
  onChanged: (updated: Post) => void;
  onDeleted: (postId: number) => void;
}

/**
 * One post in the feed. The post's own actions (react, edit, delete) are on the card; its comments are in
 * the full-screen viewer, which opens from a picture or from the comments button and works on this same
 * post, so a reaction or a new comment made there shows on the card at once.
 *
 * @param props - The academy, the post, who is looking, its box, and what to call when the post changes or is deleted.
 * @returns The card, and the viewer while it is open.
 */
export function PostCard({
  subdomain,
  post,
  currentUserId,
  isManager,
  canSetAudience,
  boxClassName,
  isFirst = false,
  onChanged,
  onDeleted,
}: PostCardProps): ReactElement {
  const canModeratePost = isManager || post.author_id === currentUserId;
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const viewer = usePostViewer();

  const images = post.media.filter((item) => item.media_type === "image");
  const videos = post.media.filter((item) => item.media_type === "video");

  function handleReact(type: ReactionType): void {
    setError(null);
    applyReaction(subdomain, post, type)
      .then(onChanged)
      .catch((err: unknown) => {
        logger.error("Could not react to a post", { postId: post.id, error: toErrorMessage(err, "unknown") });
        setError(toErrorMessage(err, "Could not react to that post."));
      });
  }

  function handleSaveEdit(draft: PostDraft): void {
    setBusy(true);
    setError(null);
    updatePost(subdomain, post.id, draft)
      .then((updated) => {
        onChanged(updated);
        setEditing(false);
        if (draft.audience) markAudienceHintsSeen();
      })
      .catch((err: unknown) => {
        logger.error("Could not save a post", { postId: post.id, error: toErrorMessage(err, "unknown") });
        setError(toErrorMessage(err, "Could not save that post."));
      })
      .finally(() => setBusy(false));
  }

  function handleDeletePost(): void {
    if (!window.confirm("Delete this post?")) return;
    setBusy(true);
    setError(null);
    deletePost(subdomain, post.id)
      .then(() => onDeleted(post.id))
      .catch((err: unknown) => {
        logger.error("Could not delete a post", { postId: post.id, error: toErrorMessage(err, "unknown") });
        setError(toErrorMessage(err, "Could not delete that post."));
      })
      .finally(() => setBusy(false));
  }

  return (
    <div className={boxClassName}>
      <div className="flex items-start justify-between gap-3">
        <PostAuthorLine post={post} isEager={isFirst}>
          {canSetAudience && <AudienceTag audience={post.audience} />}
        </PostAuthorLine>

        {canModeratePost && !editing && (
          <PostActionsMenu onEdit={() => setEditing(true)} onDelete={handleDeletePost} />
        )}
      </div>

      {editing ? (
        <PostEditForm
          post={post}
          canSetAudience={canSetAudience}
          isBusy={busy}
          onSave={handleSaveEdit}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <PostBodyText body={post.body} className="mt-3 text-sm leading-relaxed text-white [overflow-wrap:anywhere]" />
      )}

      {images.length > 0 && (
        <PostImageGallery
          images={images}
          isEager={isFirst}
          onOpen={(image, opener) => viewer.open({ mediaId: image.id, showComments: false }, opener)}
        />
      )}

      {videos.map((item) => (
        <video key={item.id} src={item.file} controls preload="metadata" className="mt-3 w-full rounded-lg" />
      ))}

      {error && (
        <p role="alert" className="mt-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <PostReactionBar
        post={post}
        surface="card"
        onReact={handleReact}
        onOpenComments={(opener) => viewer.open({ mediaId: null, showComments: true }, opener)}
      />

      {viewer.start && (
        <PostViewer
          subdomain={subdomain}
          post={post}
          currentUserId={currentUserId}
          isManager={isManager}
          start={viewer.start}
          onPostChanged={onChanged}
          onClose={viewer.close}
        />
      )}
    </div>
  );
}
