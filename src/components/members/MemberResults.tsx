/** The member cards and everything shown instead of them: placeholders, empty, no results, error. */

import type { ReactElement } from "react";

import type { MemberListState } from "../../hooks/useMemberList";
import { SmallButton } from "../ui/SmallButton";
import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { LoadMore } from "./LoadMore";
import type { MemberCardActions } from "./MemberActionsMenu";
import { MemberCard } from "./MemberCard";

const GRID_CLASS = "grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4";
const PLACEHOLDER_COUNT = 8;

/** Empty glass cards standing in while the first page loads. */
function MemberPlaceholders(): ReactElement {
  return (
    <>
      <p role="status" className="sr-only">
        Loading members…
      </p>
      <div aria-hidden="true" className={GRID_CLASS}>
        {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
          <div key={index} className={`h-56 rounded-[22px] motion-safe:animate-pulse ${DARK_GLASS_CLASS}`} />
        ))}
      </div>
    </>
  );
}

/** A centred line on glass for an empty list. */
function EmptyMessage({ q }: { q: string }): ReactElement {
  return (
    <p className={`rounded-[22px] px-4 py-8 text-center text-white [overflow-wrap:anywhere] ${DARK_GLASS_CLASS}`}>
      {q ? (
        <>
          No members match “<bdi>{q}</bdi>”.
        </>
      ) : (
        'No members yet. Use "Add member" to add the first one.'
      )}
    </p>
  );
}

interface MemberResultsProps {
  state: MemberListState;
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
export function MemberResults({ state, isUpdating, actions, onLoadMore, onRetry }: MemberResultsProps): ReactElement {
  if (state.status === "loading") return <MemberPlaceholders />;

  if (state.status === "error") {
    return (
      <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
        <p>{state.message}</p>
        <SmallButton variant="dark" onClick={onRetry}>
          Try again
        </SmallButton>
      </div>
    );
  }

  return (
    <div aria-busy={isUpdating} className={`flex flex-col gap-3 ${isUpdating ? "opacity-60" : ""}`}>
      <p role="status" className="sr-only">
        {isUpdating ? "Updating…" : `${state.count} members`}
      </p>
      {state.members.length === 0 ? (
        <EmptyMessage q={state.q} />
      ) : (
        <ul role="list" aria-label="Members" className={GRID_CLASS}>
          {state.members.map((member) => (
            <MemberCard key={member.id} member={member} actions={actions} />
          ))}
        </ul>
      )}
      {state.next && !isUpdating && <LoadMore hasFailed={state.more === "error"} onLoadMore={onLoadMore} />}
    </div>
  );
}
