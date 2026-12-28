/** A newsletter feed: the academy's posts, newest first, page by page. */

import { useEffect, useState } from "react";
import type { ReactElement } from "react";

import type { Post, PostList } from "../../api/newsletterApi";
import { listPosts } from "../../api/newsletterApi";
import { toErrorMessage } from "../../utils/errorMessage";
import { logger } from "../../utils/logger";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { FeedStatusMessage } from "./FeedStatusMessage";
import { CARD_POST_BOX_CLASS, PAGE_POST_BOX_CLASS } from "./postBox";
import { PostCard } from "./PostCard";

type LoadState = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; page: PostList };

interface PostFeedProps {
  subdomain: string;
  currentUserId: number;
  isManager: boolean;
  /** Whether the current viewer is a manager or admin: sees and may change each post's audience. */
  canSetAudience: boolean;
  /** True when the feed sits directly on the grass background (the page), not inside a card. */
  isOnBackdrop?: boolean;
  /** Changes when a new post was published, to load the first page again. */
  reloadToken: number;
  /** Called after Previous/Next has loaded another page, so the host can scroll back to the top. */
  onPageChange?: () => void;
}

/**
 * The feed.
 *
 * @param props - The academy, who is looking, what the feed sits on, and when to reload.
 * @returns The posts, or the loading, error or empty message.
 */
export function PostFeed({
  subdomain,
  currentUserId,
  isManager,
  canSetAudience,
  isOnBackdrop = false,
  reloadToken,
  onPageChange,
}: PostFeedProps): ReactElement {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  function load(url?: string): void {
    listPosts(subdomain, url)
      .then((page) => {
        setState({ status: "ready", page });
        if (url) onPageChange?.();
      })
      .catch((error: unknown) => {
        logger.error("Could not load posts", { subdomain, error: toErrorMessage(error, "unknown") });
        setState({ status: "error", message: toErrorMessage(error, "Could not load posts.") });
      });
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- TODO(0040): runs for a new academy or a new post only
  }, [subdomain, reloadToken]);

  /** Change the shown posts, if there are any. */
  function updatePosts(change: (posts: Post[]) => Post[]): void {
    setState((current) =>
      current.status === "ready"
        ? { status: "ready", page: { ...current.page, results: change(current.page.results) } }
        : current,
    );
  }

  return (
    <div aria-busy={state.status === "loading"} className={`flex flex-col gap-4 ${isOnBackdrop ? "" : "flex-1"}`}>
      {state.status === "loading" && <FeedStatusMessage isOnBackdrop={isOnBackdrop} status="loading" />}
      {state.status === "error" && <FeedStatusMessage status="error" message={state.message} />}
      {state.status === "ready" && state.page.results.length === 0 && (
        <FeedStatusMessage isOnBackdrop={isOnBackdrop} status="empty" />
      )}

      {state.status === "ready" &&
        state.page.results.map((post, index) => (
          <PostCard
            key={post.id}
            isFirst={index === 0}
            subdomain={subdomain}
            post={post}
            currentUserId={currentUserId}
            isManager={isManager}
            canSetAudience={canSetAudience}
            boxClassName={isOnBackdrop ? PAGE_POST_BOX_CLASS : CARD_POST_BOX_CLASS}
            onChanged={(updated) => updatePosts((posts) => posts.map((p) => (p.id === updated.id ? updated : p)))}
            onDeleted={(postId) => updatePosts((posts) => posts.filter((p) => p.id !== postId))}
          />
        ))}

      {state.status === "ready" && (state.page.next || state.page.previous) && (
        <div className={`flex justify-center gap-2 ${isOnBackdrop ? `self-center rounded-xl p-2 ${DARK_GLASS_CLASS}` : ""}`}>
          <SmallButton
            variant="dark"
            disabled={!state.page.previous}
            onClick={() => state.page.previous && load(state.page.previous)}
          >
            Previous
          </SmallButton>
          <SmallButton
            variant="dark"
            disabled={!state.page.next}
            onClick={() => state.page.next && load(state.page.next)}
          >
            Next
          </SmallButton>
        </div>
      )}
    </div>
  );
}
