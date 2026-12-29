/** An academy manager's Add member page: choose a role, search for a person, add or invite them. */

import { useState } from "react";
import type { ReactElement } from "react";

import { RoleChoice, UserSearchResults } from "../components/add-member";
import { SearchBox } from "../components/members";
import type { MemberRole } from "../api/managerMembersApi";
import { useAddOrInvite } from "../hooks/useAddOrInvite";
import { useUserSearch } from "../hooks/useUserSearch";
import { getAcademySubdomain } from "../utils/subdomain";

/** The page for one academy. */
function AddMember({ subdomain }: { subdomain: string }): ReactElement {
  const [term, setTerm] = useState("");
  const [role, setRole] = useState<MemberRole>("player");
  const search = useUserSearch(subdomain, term);
  const actions = useAddOrInvite(subdomain, role, search.answeredVersion);

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      <RoleChoice role={role} onRoleChange={setRole} />
      <div className="flex">
        <SearchBox id="add-member-search" label="Name, email or phone" term={term} onTermChange={setTerm} />
      </div>
      <UserSearchResults search={search} actions={actions} />
    </div>
  );
}

/**
 * The Add member page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function AddMemberPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <AddMember subdomain={subdomain} /> : null;
}
