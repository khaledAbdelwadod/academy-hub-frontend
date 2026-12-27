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
import { DARK_MUTED_TEXT_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import type { FeedSurface } from "./feedSurface";
import { SURFACE_BUTTON_VARIANT } from "./feedSurface";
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
  /** True for the post at the top of the feed: it is on the first screen, so its pictures load at once. */
  isFirst?: boolean;
  onChanged: (updated: Post) => void;
  onDeleted: (postId: number) => void;
}

/** The box and the colours of a post's parts for one surface. */
interface PostTone {
  box: string;
  name: string;
  date: string;
  body: string;
  error: string;
  /** The edit box's border, fill, text and focus. */
  field: string;
}

/**
 * What a post looks like on each surface. On the page's video it is frosted glass with dark text. On the Home
 * card it is a dark grey panel one step lighter than the card (`DARK_PANEL_CLASS`) with white text and grey
 * secondary text; it is not blurred, because it sits inside a blurred card.
 */
const POST_TONE: Record<FeedSurface, PostTone> = {
  video: {
    box: "rounded-[22px] border border-mint bg-white/40 p-5 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.15)] backdrop-blur-2xl sm:p-6",
    name: "text-black",
    date: "text-black/40",
    body: "text-black/80",
    error: "text-red-400",
    field: "border-mint bg-white text-black focus:border-pine",
  },
  card: {
    box: DARK_PANEL_CLASS,
    name: "text-white",
    date: DARK_MUTED_TEXT_CLASS,
    body: "text-white",
    error: "text-red-300",
    field: "border-white/20 bg-black/30 text-white focus:border-white",
  },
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
  isFirst = false,
  onChanged,
  onDeleted,
}: PostCardProps): ReactElement {
  const tone = POST_TONE[surface];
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
    <div className={tone.box}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <PersonAvatar
            avatarUrl={post.author_avatar}
            firstName={post.author_first_name}
            lastName={post.author_last_name}
            isEager={isFirst}
          />
          <div>
            <p className={`text-sm font-semibold ${tone.name}`}>
              {post.author_first_name} {post.author_last_name}
            </p>
            <p className={`text-xs ${tone.date}`}>{formatPostDateTime(post.created_at)}</p>
          </div>
        </div>

        {canModeratePost && !editing && (
          <PostActionsMenu
            surface={surface}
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
            className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none ${tone.field}`}
          />
          <div className="flex gap-2">
            <SmallButton type="submit" variant="primary" disabled={busy || !editDraft.trim()}>
              Save
            </SmallButton>
            <SmallButton
              type="button"
              variant={SURFACE_BUTTON_VARIANT[surface]}
              disabled={busy}
              onClick={() => setEditing(false)}
            >
              Cancel
            </SmallButton>
          </div>
        </form>
      ) : (
        <PostBodyText body={post.body} className={`mt-3 text-sm leading-relaxed ${tone.body}`} />
      )}

      {images.length > 0 && (
        <PostImageGallery
          images={images}
          surface={surface}
          isEager={isFirst}
          onOpen={(image, opener) => viewer.open({ mediaId: image.id, showComments: false }, opener)}
        />
      )}

      {videos.map((item) => (
        <video key={item.id} src={item.file} controls preload="metadata" className="mt-3 w-full rounded-lg" />
      ))}

      {error && <p className={`mt-2 text-sm ${tone.error}`}>{error}</p>}

      <PostReactionBar
        post={post}
        surface={surface}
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
