/** The Academy Profile "Locations" tab: the academy's main location plus the extra ones, which are edited here. */

import { useState } from "react";
import type { ReactElement } from "react";

import type { Branch } from "../../api/branchApi";
import { createBranch, deleteBranch, listBranches, updateBranch } from "../../api/branchApi";
import type { ManagerAcademyProfile } from "../../api/managerAcademyApi";
import { useListAction } from "../../hooks/useListAction";
import { useReloadableList } from "../../hooks/useReloadableList";
import { AddButton } from "../ui/AddButton";
import { DARK_ERROR_CLASS } from "../ui/darkGlass";
import { CARD_GRID_CLASS, GLASS_CARD_CLASS } from "../ui/darkStyles";
import { ErrorBox, LoadingCards } from "../ui/DarkStatus";
import { BranchCard, MainLocationCard } from "./LocationCards";
import { LocationDialog } from "./LocationDialog";
import type { LocationValues } from "./LocationDialog";

const ADD_ID = "add-location";

/** The id of a location's "⋮" button. */
function menuButtonId(branchId: number): string {
  return `location-${branchId}-menu`;
}

interface AcademyLocationsTabProps {
  subdomain: string;
  profile: ManagerAcademyProfile;
}

function locationCountLabel(total: number): string {
  return total > 0 ? `${total} location${total === 1 ? "" : "s"}` : "None";
}

/**
 * The count, "+ Location", the cards and the small window.
 *
 * @param props - The academy's subdomain, and its profile for the main location.
 * @returns The tab's content.
 */
export function AcademyLocationsTab({ subdomain, profile }: AcademyLocationsTabProps): ReactElement {
  const { state, reload, retry } = useReloadableList(listBranches, subdomain, "Could not load branches.");
  const { isBusy, error, showError, run } = useListAction(reload);
  // The window: closed, adding (null) or changing one location.
  const [editing, setEditing] = useState<{ branch: Branch | null } | null>(null);
  const branches = state.status === "ready" ? state.items : [];

  function handleRemove(branch: Branch): void {
    if (isBusy || !window.confirm(`Remove "${branch.name}"?`)) return;
    // Back to the card's "⋮" if it is still there (the removal failed), else to "+ Location".
    const focusIds = [menuButtonId(branch.id), ADD_ID];
    run(() => deleteBranch(subdomain, branch.id), "Could not remove that branch.", focusIds);
  }

  /** Resolves once the list shows the change, so the window closes onto it. */
  function handleSave(values: LocationValues): Promise<void> {
    const branch = editing?.branch;
    const request = branch ? updateBranch(subdomain, branch.id, values) : createBranch(subdomain, values);
    return request.then(reload);
  }

  return (
    <>
      {state.status === "ready" && (
        <div className="flex items-center justify-between gap-3">
          <p className="rounded-full bg-neutral-950/75 px-3 py-1 text-xs font-bold uppercase text-white">
            <bdi>{locationCountLabel(branches.length + (profile.address ? 1 : 0))}</bdi>
          </p>
          <AddButton id={ADD_ID} label="New location" onClick={() => setEditing({ branch: null })}>
            Location
          </AddButton>
        </div>
      )}

      {error && (
        <p role="alert" className={DARK_ERROR_CLASS}>
          {error}
        </p>
      )}

      <ul role="list" aria-label="Locations" aria-busy={isBusy} className={CARD_GRID_CLASS}>
        <MainLocationCard profile={profile} />
        {branches.map((branch) => (
          <BranchCard
            key={branch.id}
            branch={branch}
            menuId={menuButtonId(branch.id)}
            onEdit={() => setEditing({ branch })}
            onRemove={() => handleRemove(branch)}
          />
        ))}
      </ul>

      {state.status === "loading" && <LoadingCards label="Loading locations…" gridClassName={CARD_GRID_CLASS} />}
      {state.status === "error" && <ErrorBox message={state.message} onRetry={retry} />}
      {state.status === "ready" && branches.length === 0 && (
        <p className={`text-center ${GLASS_CARD_CLASS} py-8`}>None yet - add another training location.</p>
      )}

      {editing && (
        <LocationDialog
          branch={editing.branch}
          onSave={handleSave}
          onClose={() => setEditing(null)}
          onLateFailure={showError}
        />
      )}
    </>
  );
}
