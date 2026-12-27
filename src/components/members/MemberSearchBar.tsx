/** The top of the Members page: the search box with its clear button, and "+ Member" to add one. */

import { useRef } from "react";
import type { ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS, DARK_GLASS_FILL_CLASS } from "../ui/darkGlass";
import { LineIcon } from "../ui/LineIcon";

interface MemberSearchBarProps {
  term: string;
  onTermChange: (term: string) => void;
  onAddMember: () => void;
}

/**
 * The search box and, at its end on the same line at every width, the compact "+ Member" button.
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
    <div className="flex gap-2">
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
          placeholder="Search members"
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
        aria-label="Add member"
        onClick={onAddMember}
        className={`flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-mint pe-5 ps-4 text-base font-bold text-white hover:bg-mint/85 ${DARK_FOCUS_RING_CLASS}`}
      >
        <LineIcon className="size-5">
          <path d="M12 5v14M5 12h14" />
        </LineIcon>
        Member
      </button>
    </div>
  );
}
