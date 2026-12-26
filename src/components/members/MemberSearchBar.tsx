/** The top of the Members page: the search box with its clear button, and "Add member". */

import { useRef } from "react";
import type { ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";

interface MemberSearchBarProps {
  term: string;
  onTermChange: (term: string) => void;
  onAddMember: () => void;
}

/**
 * The search box and the "Add member" button: side by side, stacked on narrow phones.
 *
 * @param props - The typed text, and what typing and "Add member" do.
 * @returns The bar.
 */
export function MemberSearchBar({ term, onTermChange, onAddMember }: MemberSearchBarProps): ReactElement {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleClear(): void {
    onTermChange("");
    inputRef.current?.focus();
  }

  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div role="search" className="relative min-w-0 flex-1">
        <label htmlFor="member-search" className="sr-only">
          Search members
        </label>
        <input
          ref={inputRef}
          id="member-search"
          type="search"
          value={term}
          onChange={(event) => onTermChange(event.target.value)}
          placeholder="Search by name, phone or email"
          autoComplete="off"
          className={`h-12 w-full rounded-full border border-white/25 pe-12 ps-5 text-base text-white placeholder:text-white/60 focus:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white/60 [&::-webkit-search-cancel-button]:hidden ${DARK_GLASS_FILL_CLASS}`}
        />
        {term !== "" && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={handleClear}
            className={`absolute end-1 top-0.5 flex size-11 items-center justify-center rounded-full text-xl text-white/70 hover:bg-white/10 hover:text-white ${DARK_FOCUS_RING_CLASS}`}
          >
            &times;
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onAddMember}
        className={`h-12 shrink-0 rounded-full bg-mint px-6 text-base font-bold text-white hover:bg-mint/85 ${DARK_FOCUS_RING_CLASS}`}
      >
        Add member
      </button>
    </div>
  );
}
