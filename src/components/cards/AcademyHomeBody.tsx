/** The Home card's body for an academy member: their subscriptions, then the latest news. */

import { useEffect, useRef } from "react";
import type { ReactElement, RefObject } from "react";

import { PostFeed } from "../newsletter/PostFeed";
import { MySubscriptionsCard } from "../subscriptions/MySubscriptionsCard";
import { CardScrollRegion } from "./CardScrollRegion";

interface AcademyHomeBodyProps {
  subdomain: string;
  /** The academy's name; the news region is named "<academy name> News". */
  academyName: string;
  currentUserId: number;
  isManager: boolean;
  /** Whether the viewer is a manager or admin: sees and may change each post's audience. */
  canSetAudience: boolean;
  /** Changes when a post was published from the Newsletters window, to load the news again. */
  newsVersion: number;
  /**
   * Changes each time the warning strip's "View" is pressed: the body then scrolls to the top and
   * puts keyboard focus on "Your subscriptions". Null when nothing was requested.
   */
  revealSubscriptionsToken: string | null;
}

interface RevealRefs {
  scrollRef: RefObject<HTMLDivElement | null>;
  subscriptionsRef: RefObject<HTMLElement | null>;
}

/**
 * Scroll the news back to the top and focus the subscriptions block whenever the token changes.
 *
 * @param token - The request token; null means no request.
 * @returns Refs to attach to the scrolling region and to the subscriptions block.
 */
function useRevealSubscriptions(token: string | null): RevealRefs {
  const scrollRef = useRef<HTMLDivElement>(null);
  const subscriptionsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (token === null) return;
    scrollRef.current?.scrollTo({ top: 0 });
    // The block only exists when the member has subscriptions; otherwise focus the news region itself.
    (subscriptionsRef.current ?? scrollRef.current)?.focus({ preventScroll: true });
  }, [token]);

  return { scrollRef, subscriptionsRef };
}

/**
 * The scrolling body of an academy member's Home card: their subscriptions block, then the academy's news.
 * The visible "<academy name> News" title is in the row's top bar.
 *
 * @param props - The academy, the viewer, and the "View" request token.
 * @returns The news region.
 */
export function AcademyHomeBody({
  subdomain,
  academyName,
  currentUserId,
  isManager,
  canSetAudience,
  newsVersion,
  revealSubscriptionsToken,
}: AcademyHomeBodyProps): ReactElement {
  const { scrollRef, subscriptionsRef } = useRevealSubscriptions(revealSubscriptionsToken);

  return (
    <CardScrollRegion label={`${academyName} News`} ref={scrollRef}>
      <MySubscriptionsCard subdomain={subdomain} ref={subscriptionsRef} />
      <PostFeed
        subdomain={subdomain}
        currentUserId={currentUserId}
        isManager={isManager}
        canSetAudience={canSetAudience}
        reloadToken={newsVersion}
        onPageChange={() => scrollRef.current?.scrollTo({ top: 0 })}
      />
    </CardScrollRegion>
  );
}
