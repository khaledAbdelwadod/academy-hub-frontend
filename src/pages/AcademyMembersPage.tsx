/** An academy manager's Members page: search, filter, add and manage the academy's own members, one card each. */

import { useState } from "react";
import type { ReactElement } from "react";

import { AddMemberModal } from "../components/admin/AddMemberModal";
import { MemberResults, MemberSearchBar, RoleFilter } from "../components/members";
import { DARK_ERROR_CLASS } from "../components/ui/darkGlass";
import { useMemberActions } from "../hooks/useMemberActions";
import { useMemberList } from "../hooks/useMemberList";
import { getAcademySubdomain } from "../utils/subdomain";

/** The page for one academy. */
function AcademyMembers({ subdomain }: { subdomain: string }): ReactElement {
  const [term, setTerm] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const { state, filter, setFilter, isUpdating, loadMore, refresh, retry } = useMemberList(subdomain, term);
  const actions = useMemberActions(subdomain, refresh);

  function handleAdded(): void {
    setIsAdding(false);
    refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      <MemberSearchBar term={term} onTermChange={setTerm} onAddMember={() => setIsAdding(true)} />
      <RoleFilter role={filter} onRoleChange={setFilter} />

      {actions.actionError && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {actions.actionError}
        </p>
      )}

      <MemberResults state={state} isUpdating={isUpdating} actions={actions} onLoadMore={loadMore} onRetry={retry} />

      {isAdding && <AddMemberModal subdomain={subdomain} onClose={() => setIsAdding(false)} onAdded={handleAdded} />}
    </div>
  );
}

/**
 * The Members page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function AcademyMembersPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <AcademyMembers subdomain={subdomain} /> : null;
}
