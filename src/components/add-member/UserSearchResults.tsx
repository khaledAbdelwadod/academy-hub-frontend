/** The Add member search's results, with the page's wording for the list's states. */

import type { ReactElement } from "react";

import type { AddOrInvite } from "../../hooks/useAddOrInvite";
import type { UserSearch } from "../../hooks/useUserSearch";
import { CardList, EAGER_CARD_COUNT } from "../members";
import { DARK_GLASS_CLASS } from "../ui/darkGlass";
import { UserSearchCard } from "./UserSearchCard";

interface UserSearchResultsProps {
  search: UserSearch;
  actions: AddOrInvite;
}

/**
 * The hint while the text is too short, otherwise the cards or the matching message.
 *
 * @param props - The search and the cards' actions.
 * @returns The results area.
 */
export function UserSearchResults({ search, actions }: UserSearchResultsProps): ReactElement {
  if (search.isTooShort) {
    return (
      <p role="status" className={`rounded-[22px] px-4 py-8 text-center text-white ${DARK_GLASS_CLASS}`}>
        Type at least 3 characters.
      </p>
    );
  }

  return (
    <CardList
      state={search.state}
      isUpdating={search.isUpdating}
      noun="results"
      label="People found"
      renderEmpty={() => "Nobody was found."}
      renderItem={(person, index) => (
        <UserSearchCard
          key={person.id}
          person={person}
          actions={actions}
          isEager={index < EAGER_CARD_COUNT}
        />
      )}
      onLoadMore={search.loadMore}
      onRetry={search.retry}
    />
  );
}
