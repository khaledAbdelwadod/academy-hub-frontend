/** An academy's public news for someone who is not its member, loading more as they scroll (decision 0040). */

import type { ReactElement } from "react";

import { buildVisitorPostsPath, listVisitorPosts } from "../../api/visitorPostApi";
import type { VisitorPost } from "../../api/visitorPostApi";
import { usePagedList } from "../../hooks/usePagedList";
import type { PagedListSource } from "../../hooks/usePagedList";
import { LoadMore } from "../members";
import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";
import { VisitorPostCard } from "./VisitorPostCard";

const NOTICE_CLASS = `rounded-[22px] px-4 py-6 text-center text-[15px] text-white ${DARK_GLASS_CLASS}`;

const VISITOR_POST_SOURCE: PagedListSource<VisitorPost> = {
  noun: "news",
  buildUrl: (subdomain, { limit }) => buildVisitorPostsPath(subdomain, limit),
  fetchPage: (url) => listVisitorPosts(url),
  fetchNextPage: (next) => listVisitorPosts(next),
};

interface VisitorPostsProps {
  subdomain: string;
  /** Where the section sits; by default a gap above it. */
  className?: string;
}

/**
 * The section. A failure to load shows a message and "Try again"; the rest of the screen stays.
 *
 * @param props - The academy's subdomain and the section's placing.
 * @returns The posts, or the empty, loading or error message.
 */
export function VisitorPosts({ subdomain, className = "mt-8" }: VisitorPostsProps): ReactElement {
  const { state, loadMore, retry } = usePagedList(VISITOR_POST_SOURCE, subdomain, "");

  return (
    <section aria-label="News" className={`flex w-full flex-col gap-3 ${className}`}>
      {state.status === "error" && (
        <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
          <p>Could not load news.</p>
          <SmallButton variant="dark" onClick={retry}>
            Try again
          </SmallButton>
        </div>
      )}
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
