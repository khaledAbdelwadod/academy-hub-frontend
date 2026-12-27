/** The member cards, with the Members page's wording for the list's states. */

import type { ReactElement, ReactNode } from "react";

import type { ManagerMemberRow, MemberRole } from "../../api/managerMembersApi";
import type { PagedListState } from "../../hooks/usePagedList";
import { CardList } from "./CardList";
import type { MemberCardActions } from "./MemberActionsMenu";
import { MemberCard } from "./MemberCard";
import { EAGER_CARD_COUNT } from "./PersonCardSummary";

/** What an empty list says when nothing was searched for, for each role filter ("" is everyone). */
const NOBODY_YET: Record<MemberRole | "", string> = {
  "": 'No members yet. Use "+ Member" to add the first one.',
  player: "No players yet",
  coach: "No coaches yet",
  admin: "No admins yet",
};

/** Why there are no cards: nothing matches the search, or there is nobody yet. */
function emptyMessage(q: string, role: MemberRole | ""): ReactNode {
  return q ? (
    <>
      No members match “<bdi>{q}</bdi>”.
    </>
  ) : (
    NOBODY_YET[role]
  );
}

interface MemberResultsProps {
  state: PagedListState<ManagerMemberRow, MemberRole>;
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
      renderItem={(member, index) => (
        <MemberCard
          key={member.id}
          member={member}
          actions={actions}
          isEager={index < EAGER_CARD_COUNT}
        />
      )}
    />
  );
}
