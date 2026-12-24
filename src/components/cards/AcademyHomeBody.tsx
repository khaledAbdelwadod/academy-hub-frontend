/** The Home card's body for an academy member: their subscriptions, then the latest news. */

import { useEffect, useRef } from "react";
import type { ReactElement, RefObject } from "react";

import { PostFeed } from "../newsletter/PostFeed";
import { MySubscriptionsCard } from "../subscriptions/MySubscriptionsCard";
import { CARD_TEXT_CLASS } from "./cardStyles";
import { HomeScrollRegion } from "./HomeScrollRegion";

interface AcademyHomeBodyProps {
  subdomain: string;
  /** The academy's name; the heading reads "<academy name> News". */
  academyName: string;
  currentUserId: number;
  isManager: boolean;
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
 * The scrolling body of an academy member's Home card: their subscriptions block, then the academy's news
 * under the heading "<academy name> News". A long name wraps onto more lines instead of running off the card.
 *
 * @param props - The academy, the viewer, and the "View" request token.
 * @returns The news region.
 */
export function AcademyHomeBody({
  subdomain,
  academyName,
  currentUserId,
  isManager,
  revealSubscriptionsToken,
}: AcademyHomeBodyProps): ReactElement {
  const { scrollRef, subscriptionsRef } = useRevealSubscriptions(revealSubscriptionsToken);
  const heading = `${academyName} News`;

  return (
    <HomeScrollRegion label={heading} ref={scrollRef}>
      <MySubscriptionsCard subdomain={subdomain} ref={subscriptionsRef} />
      <h2 className={`shrink-0 text-base leading-tight [overflow-wrap:anywhere] ${CARD_TEXT_CLASS}`}>
        {heading}
      </h2>
      <PostFeed
        subdomain={subdomain}
        currentUserId={currentUserId}
        isManager={isManager}
        canPost={false}
        surface="card"
        onPageChange={() => scrollRef.current?.scrollTo({ top: 0 })}
      />
    </HomeScrollRegion>
  );
}
