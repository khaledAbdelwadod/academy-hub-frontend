/** The list of all academies, searched by name. */

import { useState } from "react";
import type { ReactElement, ReactNode } from "react";

import { DirectoryRow } from "../components/directory";
import { CardList, SearchBox } from "../components/members";
import { useDirectoryList } from "../hooks/useDirectoryList";

/** Why there are no rows: nothing matches the search, or there is no academy. */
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
 * The page.
 *
 * @returns The search box and the academies.
 */
export function AcademyDirectoryPage(): ReactElement {
  const [term, setTerm] = useState("");
  const { state, isUpdating, loadMore, retry } = useDirectoryList(term);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      <div className="flex">
        <SearchBox id="academy-search" label="Search academies" term={term} onTermChange={setTerm} />
      </div>
      <CardList
        state={state}
        isUpdating={isUpdating}
        noun="academies"
        label="Academies"
        placeholderClassName="h-[4.5rem]"
        renderEmpty={emptyMessage}
        renderItem={(academy) => <DirectoryRow key={academy.id} academy={academy} />}
        onLoadMore={loadMore}
        onRetry={retry}
      />
    </div>
  );
}
