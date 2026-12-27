/** An academy manager's Membership Requests page: search the pending join requests and approve or reject each. */

import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { CardList, EAGER_CARD_COUNT, SearchBox } from "../components/members";
import { RequestCard } from "../components/requests";
import { useMembershipRequestList } from "../hooks/useMembershipRequestList";
import { useRequestActions } from "../hooks/useRequestActions";
import { getAcademySubdomain } from "../utils/subdomain";

/** Why there are no cards: nothing matches the search, or nothing is waiting. */
function emptyMessage(q: string): ReactNode {
  return q ? (
    <>
      No requests match “<bdi>{q}</bdi>”.
    </>
  ) : (
    "No pending requests"
  );
}

/** The page for one academy. */
function MembershipRequests({ subdomain }: { subdomain: string }): ReactElement {
  const [term, setTerm] = useState("");
  const { state, isUpdating, loadMore, refresh, retry } = useMembershipRequestList(subdomain, term);
  const actions = useRequestActions(subdomain, refresh);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      <div className="flex">
        <SearchBox id="request-search" label="Search requests" term={term} onTermChange={setTerm} />
      </div>

      <CardList
        state={state}
        isUpdating={isUpdating}
        noun="requests"
        label="Membership requests"
        renderEmpty={emptyMessage}
        renderItem={(request, index) => (
          <RequestCard key={request.id} request={request} actions={actions} isEager={index < EAGER_CARD_COUNT} />
        )}
        onLoadMore={loadMore}
        onRetry={retry}
      />
    </div>
  );
}

/**
 * The Membership Requests page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function MembershipRequestsPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <MembershipRequests subdomain={subdomain} /> : null;
}
