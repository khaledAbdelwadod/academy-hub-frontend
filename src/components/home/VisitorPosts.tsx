/** The academy's public news under the non-member screen, loading more as the visitor scrolls (decision 0040). */

import type { ReactElement } from "react";

import { buildVisitorPostsPath, listVisitorPosts } from "../../api/visitorPostApi";
import type { VisitorPost } from "../../api/visitorPostApi";
import { usePagedList } from "../../hooks/usePagedList";
import type { PagedListSource } from "../../hooks/usePagedList";
import { LoadMore } from "../members";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";
import { VisitorPostCard } from "./VisitorPostCard";

const NOTICE_CLASS = `rounded-[22px] px-4 py-6 text-center text-[15px] text-white ${DARK_GLASS_CLASS}`;

const VISITOR_POST_SOURCE: PagedListSource<VisitorPost> = {
  noun: "news",
  buildUrl: (subdomain, { limit }) => buildVisitorPostsPath(subdomain, limit),
  fetchPage: (url) => listVisitorPosts(url),
  fetchNextPage: (next) => listVisitorPosts(next),
};

/**
 * The section. It is not shown at all when the feed cannot be loaded: the server refuses it (403) to
 * someone who is a member after all, and the screen above works without it.
 *
 * @param props - The academy's subdomain.
 * @returns The posts, the empty or loading message, or nothing.
 */
export function VisitorPosts({ subdomain }: { subdomain: string }): ReactElement | null {
  const { state, loadMore } = usePagedList(VISITOR_POST_SOURCE, subdomain, "");

  if (state.status === "error") return null;

  return (
    <section aria-label="News" className="mt-8 flex w-full flex-col gap-3">
      {state.status === "loading" && (
        <p role="status" className={NOTICE_CLASS}>
          Loading news…
        </p>
      )}
      {state.status === "ready" && state.items.length === 0 && <p className={NOTICE_CLASS}>No news yet</p>}
      {state.status === "ready" && state.items.length > 0 && (
        <ul role="list" className="flex flex-col gap-3">
          {state.items.map((post, index) => (
            <VisitorPostCard key={post.id} post={post} isFirst={index === 0} />
          ))}
        </ul>
      )}
      {state.status === "ready" && state.next && (
        <LoadMore noun="news" hasFailed={state.more === "error"} onLoadMore={loadMore} />
      )}
    </section>
  );
}
