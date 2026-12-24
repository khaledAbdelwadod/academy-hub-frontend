/** One newsletter post in the feed: text, pictures, videos and the reactions line - shared by the manager's
 * Newsletters tab and the member-facing Academy Home feed. Pressing a picture or the comments button opens
 * the post in the full-screen viewer, where the comments are.
 */

import { useState } from "react";
import type { ChangeEvent, FormEvent, ReactElement } from "react";

import type { Post, ReactionType } from "../../api/newsletterApi";
import { deletePost, updatePost } from "../../api/newsletterApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { formatPostDateTime } from "../../utils/postFormatting";
import { SmallButton } from "../ui/SmallButton";
import type { FeedSurface } from "./FeedStatusMessage";
import { PersonAvatar } from "./PersonAvatar";
import { PostActionsMenu } from "./PostActionsMenu";
import { PostBodyText } from "./PostBodyText";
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
  /** What the post sits on. Defaults to "video". */
  surface?: FeedSurface;
  onChanged: (updated: Post) => void;
  onDeleted: (postId: number) => void;
}

/**
 * The post box's fill and text colour for each surface. On the video it is frosted glass. On the grass of
 * the Home card it is nearly solid white with explicit dark text: glass would show the grass through it,
 * and the card's own text is white.
 */
const SURFACE_CLASS: Record<FeedSurface, string> = {
  video: "bg-white/40",
  card: "bg-white/90 text-black",
};

/**
 * One post in the feed. The post's own actions (react, edit, delete) are on the card; its comments are in
 * the full-screen viewer, which opens from a picture or from the comments button and works on this same
 * post, so a reaction or a new comment made there shows on the card at once.
 *
 * @param props - The academy, the post, who is looking, what it sits on, and what to call when the post changes or is deleted.
 * @returns The card, and the viewer while it is open.
 */
export function PostCard({
  subdomain,
  post,
  currentUserId,
  isManager,
  surface = "video",
  onChanged,
  onDeleted,
}: PostCardProps): ReactElement {
  const canModeratePost = isManager || post.author_id === currentUserId;
  const [editing, setEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(post.body);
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

  function handleSaveEdit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const body = editDraft.trim();
    if (!body) return;

    setBusy(true);
    setError(null);
    updatePost(subdomain, post.id, body)
      .then((updated) => {
        onChanged(updated);
        setEditing(false);
      })
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not save that post."))
      .finally(() => setBusy(false));
  }

  function handleDeletePost(): void {
    if (!window.confirm("Delete this post?")) return;
    setBusy(true);
    setError(null);
    deletePost(subdomain, post.id)
      .then(() => onDeleted(post.id))
      .catch((err: unknown) => setError(err instanceof Error ? err.message : "Could not delete that post."))
      .finally(() => setBusy(false));
  }

  return (
    <div
      className={`rounded-[22px] border border-mint p-5 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.15)] backdrop-blur-2xl sm:p-6 ${SURFACE_CLASS[surface]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <PersonAvatar
            avatarUrl={post.author_avatar}
            firstName={post.author_first_name}
            lastName={post.author_last_name}
          />
          <div>
            <p className="text-sm font-semibold text-black">
              {post.author_first_name} {post.author_last_name}
            </p>
            <p className="text-xs text-black/40">{formatPostDateTime(post.created_at)}</p>
          </div>
        </div>

        {canModeratePost && !editing && (
          <PostActionsMenu
            onEdit={() => {
              setEditDraft(post.body);
              setEditing(true);
            }}
            onDelete={handleDeletePost}
          />
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSaveEdit} className="mt-3 flex flex-col gap-2">
          <textarea
            value={editDraft}
            onChange={(event: ChangeEvent<HTMLTextAreaElement>) => setEditDraft(event.target.value)}
            rows={3}
            className="w-full rounded-lg border border-mint bg-white px-3 py-2 text-sm text-black focus:border-pine focus:outline-none"
          />
          <div className="flex gap-2">
            <SmallButton type="submit" variant="primary" disabled={busy || !editDraft.trim()}>
              Save
            </SmallButton>
            <SmallButton type="button" disabled={busy} onClick={() => setEditing(false)}>
              Cancel
            </SmallButton>
          </div>
        </form>
      ) : (
        <PostBodyText body={post.body} className="mt-3 text-sm leading-relaxed text-black/80" />
      )}

      {images.length > 0 && (
        <PostImageGallery
          images={images}
          onOpen={(image, opener) => viewer.open({ mediaId: image.id, showComments: false }, opener)}
        />
      )}

      {videos.map((item) => (
        <video key={item.id} src={item.file} controls className="mt-3 w-full rounded-lg" />
      ))}

      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}

      <PostReactionBar
        post={post}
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
