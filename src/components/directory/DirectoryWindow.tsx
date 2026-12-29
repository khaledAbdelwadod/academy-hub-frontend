/** The Academies window of the card row: a name search box over the academy cards, which scroll on their own. */

import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { useDirectoryList } from "../../hooks/useDirectoryList";
import { useMyAcademies } from "../../hooks/useMyAcademies";
import { CardScrollRegion } from "../cards/CardScrollRegion";
import { CARD_SURFACE_CLASS } from "../cards/cardStyles";
import { CardList, SearchBox } from "../members";
import { DirectoryCard } from "./DirectoryCard";

/** Why there are no cards: nothing matches the search, or there is no academy. */
function emptyMessage(q: string): ReactNode {
  return q ? (
    <>
      No academies match “<bdi>{q}</bdi>”.
    </>
  ) : (
    "No academies yet"
  );
}

/**
 * The window.
 *
 * @returns The search box and the academies.
 */
export function DirectoryWindow(): ReactElement {
  const [term, setTerm] = useState("");
  const { state, isUpdating, loadMore, retry } = useDirectoryList(term);
  const { state: mine } = useMyAcademies();
  // Until the user's own academies are known, every card opens the academy's page, which has an "Open" link.
  const ownSubdomains = new Set(mine.status === "ready" ? mine.academies.map((academy) => academy.subdomain) : []);

  return (
    <section aria-label="Academies" className={CARD_SURFACE_CLASS}>
      <div className="flex shrink-0 px-4 pt-4 sm:px-6 sm:pt-6">
        <SearchBox id="academy-search" label="Search academies" term={term} onTermChange={setTerm} />
      </div>
      <CardScrollRegion label="Academy list">
        <CardList
          state={state}
          isUpdating={isUpdating}
          noun="academies"
          label="Academies"
          placeholderClassName="h-72 shrink-0"
          renderEmpty={emptyMessage}
          renderItem={(academy) => (
            <DirectoryCard key={academy.id} academy={academy} isOwn={ownSubdomains.has(academy.subdomain)} />
          )}
          onLoadMore={loadMore}
          onRetry={retry}
        />
      </CardScrollRegion>
    </section>
  );
}
