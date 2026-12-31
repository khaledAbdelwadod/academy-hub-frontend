/** An academy manager/admin's Teams page: "+ Add Team", then one card per team. */

import { useState } from "react";
import type { ReactElement } from "react";

import { TeamFormModal } from "../components/admin/TeamFormModal";
import { CardList, EAGER_CARD_COUNT } from "../components/members";
import { TeamCard } from "../components/teams/TeamCard";
import { DARK_FOCUS_RING_CLASS } from "../components/ui/darkGlass";
import { LineIcon } from "../components/ui/LineIcon";
import { useTeamList } from "../hooks/useTeamList";
import { getAcademySubdomain } from "../utils/subdomain";

/** The page for one academy. */
function Teams({ subdomain }: { subdomain: string }): ReactElement {
  const { state, isUpdating, loadMore, refresh, retry } = useTeamList(subdomain);
  const [isCreating, setIsCreating] = useState(false);

  function handleSaved(): void {
    setIsCreating(false);
    refresh();
  }

  return (
    <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-4 px-4 pb-6 pt-2 sm:px-8">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          className={`flex h-12 shrink-0 items-center gap-1.5 rounded-full bg-mint pe-5 ps-4 text-base font-bold text-white hover:bg-mint/85 ${DARK_FOCUS_RING_CLASS}`}
        >
          <LineIcon className="size-5">
            <path d="M12 5v14M5 12h14" />
          </LineIcon>
          Add Team
        </button>
      </div>

      <CardList
        state={state}
        isUpdating={isUpdating}
        noun="teams"
        label="Teams"
        renderEmpty={() => "No teams yet"}
        renderItem={(team, index) => (
          <TeamCard key={team.id} team={team} isEager={index < EAGER_CARD_COUNT} />
        )}
        onLoadMore={loadMore}
        onRetry={retry}
      />

      {isCreating && (
        <TeamFormModal
          subdomain={subdomain}
          team={null}
          onClose={() => setIsCreating(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}

/**
 * The Teams page of the academy whose address this is.
 *
 * @returns The page, or nothing off an academy address (the route never shows it there).
 */
export function TeamsPage(): ReactElement | null {
  const subdomain = getAcademySubdomain();
  return subdomain ? <Teams subdomain={subdomain} /> : null;
}
