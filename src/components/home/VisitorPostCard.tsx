/** One public post on the non-member screen: read-only, with its pictures and videos opening full screen. */

import type { ReactElement } from "react";

import type { PostMedia } from "../../api/newsletterApi";
import type { VisitorPost } from "../../api/visitorPostApi";
import { PostAuthorLine } from "../newsletter/PostAuthorLine";
import { PostBodyText } from "../newsletter/PostBodyText";
import { PostCounts } from "../newsletter/PostCounts";
import { PostImageGallery } from "../newsletter/PostImageGallery";
import { ReadOnlyPostViewer, usePostViewer } from "../newsletter/viewer";
import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";

interface VideoTileProps {
  video: PostMedia;
  onOpen: (opener: HTMLButtonElement) => void;
}

/** A video's first frame with a play mark; pressing it opens the viewer, which has the player. */
function VideoTile({ video, onOpen }: VideoTileProps): ReactElement {
  return (
    <button
      type="button"
      aria-label="Play video"
      onClick={(event) => onOpen(event.currentTarget)}
      className={`relative mt-3 block w-full overflow-hidden rounded-lg bg-black ${DARK_FOCUS_RING_CLASS}`}
    >
      <video src={video.file} preload="metadata" muted playsInline tabIndex={-1} className="max-h-[360px] w-full" />
      <span
        aria-hidden="true"
        className="absolute inset-0 m-auto flex size-14 items-center justify-center rounded-full bg-black/60 text-2xl text-white"
      >
        ▶
      </span>
    </button>
  );
}

interface VisitorPostCardProps {
  post: VisitorPost;
  /** True for the newest post, whose pictures load at once. */
  isFirst: boolean;
}

/**
 * The card. There is nothing to react with or write into.
 *
 * @param props - The post and whether it is the first one.
 * @returns The list item, and the viewer while it is open.
 */
export function VisitorPostCard({ post, isFirst }: VisitorPostCardProps): ReactElement {
  const viewer = usePostViewer();
  const images = post.media.filter((item) => item.media_type === "image");
  const videos = post.media.filter((item) => item.media_type === "video");

  function openOn(mediaId: number, opener: HTMLElement): void {
    viewer.open({ mediaId, showComments: false }, opener);
  }

  return (
    <li className={`rounded-[22px] p-4 text-white sm:p-5 ${DARK_GLASS_CLASS}`}>
      <PostAuthorLine post={post} isEager={isFirst} />
      <PostBodyText body={post.body} className="mt-3 text-sm leading-relaxed [overflow-wrap:anywhere]" />
      {images.length > 0 && (
        <PostImageGallery images={images} isEager={isFirst} onOpen={(image, opener) => openOn(image.id, opener)} />
      )}
      {videos.map((video) => (
        <VideoTile key={video.id} video={video} onOpen={(opener) => openOn(video.id, opener)} />
      ))}
      <PostCounts post={post} className="border-white/10 text-white/70" />
      {viewer.start && <ReadOnlyPostViewer post={post} start={viewer.start} onClose={viewer.close} />}
    </li>
  );
}
