/** A grid of person cards and everything shown instead of it: placeholders, empty, error. */

import type { ReactElement, ReactNode } from "react";

import type { PagedListState } from "../../hooks/usePagedList";
import { SmallButton } from "../ui/SmallButton";
import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { LoadMore } from "./LoadMore";

const GRID_CLASS = "grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3";
const PLACEHOLDER_COUNT = 8;

/** Empty glass cards standing in while the first page loads. */
function Placeholders({
  noun,
  heightClassName,
  gridClassName,
}: {
  noun: string;
  heightClassName: string;
  gridClassName: string;
}): ReactElement {
  return (
    <>
      <p role="status" className="sr-only">
        Loading {noun}…
      </p>
      <div aria-hidden="true" className={gridClassName}>
        {Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => (
          <div key={index} className={`${heightClassName} rounded-[22px] motion-safe:animate-pulse ${DARK_GLASS_CLASS}`} />
        ))}
      </div>
    </>
  );
}

interface CardListProps<Item, Filter extends string> {
  state: PagedListState<Item, Filter>;
  isUpdating: boolean;
  /** What is listed, plural and lower case, for the status and loading lines. */
  noun: string;
  /** The accessible name of the list. */
  label: string;
  /** The line shown when the list is empty; `q` and `filter` are the search and filter it answers. */
  renderEmpty: (q: string, filter: Filter | "") => ReactNode;
  /** The height of the loading placeholders, where the items are not person cards. */
  placeholderClassName?: string;
  /** The grid's columns, where the cards need other breakpoints than person cards. */
  gridClassName?: string;
  /** One `<li>` with a key; `index` is its place in the list, counted from 0. */
  renderItem: (item: Item, index: number) => ReactNode;
  onLoadMore: () => void;
  onRetry: () => void;
}

/**
 * The list in whichever state it is.
 *
 * @param props - The list state, its wording, how to draw an item, and how to load more or retry.
 * @returns The cards or the matching message.
 */
export function CardList<Item, Filter extends string = never>(props: CardListProps<Item, Filter>): ReactElement {
  const { state, isUpdating, noun, label, renderEmpty, renderItem, onLoadMore, onRetry } = props;
  const { placeholderClassName = "h-40 xl:h-48", gridClassName = GRID_CLASS } = props;

  if (state.status === "loading") {
    return <Placeholders noun={noun} heightClassName={placeholderClassName} gridClassName={gridClassName} />;
  }

  if (state.status === "error") {
    return (
      <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
        <p>{state.message}</p>
        <SmallButton variant="dark" className="min-h-11" onClick={onRetry}>
          Try again
        </SmallButton>
      </div>
    );
  }

  return (
    <div aria-busy={isUpdating} className={`flex flex-col gap-3 ${isUpdating ? "opacity-60" : ""}`}>
      <p role="status" className="sr-only">
        {isUpdating ? "Updating…" : `${state.count} ${noun}`}
      </p>
      {state.items.length === 0 ? (
        <p className={`rounded-[22px] px-4 py-8 text-center text-white [overflow-wrap:anywhere] ${DARK_GLASS_CLASS}`}>
          {renderEmpty(state.q, state.filter)}
        </p>
      ) : (
        <ul role="list" aria-label={label} className={gridClassName}>
          {state.items.map(renderItem)}
        </ul>
      )}
      {state.next && !isUpdating && (
        <LoadMore
          noun={noun}
          hasFailed={state.more === "error"}
          errorMessage={state.moreErrorMessage}
          onLoadMore={onLoadMore}
        />
      )}
    </div>
  );
}
