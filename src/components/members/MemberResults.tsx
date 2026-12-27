/** The member cards, with the Members page's wording for the list's states. */

import type { ReactElement, ReactNode } from "react";

import type { ManagerMemberRow } from "../../api/managerMembersApi";
import type { PagedListState } from "../../hooks/usePagedList";
import { CardList } from "./CardList";
import type { MemberCardActions } from "./MemberActionsMenu";
import { MemberCard } from "./MemberCard";

/** Why there are no cards: nothing matches the search, or there is nobody yet. */
function emptyMessage(q: string): ReactNode {
  return q ? (
    <>
      No members match “<bdi>{q}</bdi>”.
    </>
  ) : (
    'No members yet. Use "+ Member" to add the first one.'
  );
}

interface MemberResultsProps {
  state: PagedListState<ManagerMemberRow>;
  isUpdating: boolean;
  actions: MemberCardActions;
  onLoadMore: () => void;
  onRetry: () => void;
}

/**
 * The list in whichever state it is.
 *
 * @param props - The list state, the card actions, and how to load more or retry.
 * @returns The cards or the matching message.
 */
export function MemberResults({ actions, ...list }: MemberResultsProps): ReactElement {
  return (
    <CardList
      {...list}
      noun="members"
      label="Members"
      renderEmpty={emptyMessage}
      renderItem={(member) => <MemberCard key={member.id} member={member} actions={actions} />}
    />
  );
}
