/** The top of the Members page: the search box, and "+ Member" to add one. */

import type { ReactElement } from "react";

import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { LineIcon } from "../ui/LineIcon";
import { SearchBox } from "./SearchBox";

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
  return (
    <div className="flex gap-2">
      <SearchBox id="member-search" label="Search members" term={term} onTermChange={onTermChange} />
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
