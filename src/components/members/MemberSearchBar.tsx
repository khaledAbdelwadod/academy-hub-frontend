/** The top of the Members page: the search box, and "+ Member" to add one. */

import type { ReactElement } from "react";

import { AddButton } from "../ui/AddButton";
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
      <AddButton label="Add member" onClick={onAddMember}>
        Member
      </AddButton>
    </div>
  );
}
