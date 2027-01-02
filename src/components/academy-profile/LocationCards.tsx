/** The location cards: the main location (read only) and one card per extra location. */

import type { ReactElement } from "react";

import type { Branch } from "../../api/branchApi";
import type { ManagerAcademyProfile } from "../../api/managerAcademyApi";
import { CardMenu } from "../ui/CardMenu";
import { DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { GLASS_CARD_CLASS } from "../ui/darkStyles";

function MapLink({ url }: { url: string }): ReactElement {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className={`flex min-h-11 items-center self-start text-sm font-bold underline ${DARK_FOCUS_RING_CLASS}`}
    >
      View on map
    </a>
  );
}

/** The academy's own address. Only the superadmin sets it. */
export function MainLocationCard({ profile }: { profile: ManagerAcademyProfile }): ReactElement {
  return (
    <li className="flex min-w-0">
      <article className={`flex w-full flex-col gap-2 [overflow-wrap:anywhere] ${GLASS_CARD_CLASS}`}>
        <h2 className={`text-xs font-bold uppercase tracking-wider ${DARK_MUTED_TEXT_CLASS}`}>Main location</h2>
        {profile.address ? (
          <>
            <p dir="auto" className="user-text text-lg font-bold">
              {profile.address}
            </p>
            {profile.google_maps_url && <MapLink url={profile.google_maps_url} />}
          </>
        ) : (
          <p className={`text-sm ${DARK_MUTED_TEXT_CLASS}`}>
            Not set yet - a superadmin sets this when creating the academy.
          </p>
        )}
      </article>
    </li>
  );
}

interface BranchCardProps {
  branch: Branch;
  /** The id of the card's "⋮" button, so focus can come back to it. */
  menuId: string;
  onEdit: () => void;
  onRemove: () => void;
}

/**
 * One extra location with its "⋮" menu.
 *
 * @param props - The location, the id for its menu button and what "Edit" and "Remove" do.
 * @returns The list item.
 */
export function BranchCard({ branch, menuId, onEdit, onRemove }: BranchCardProps): ReactElement {
  return (
    <li className="relative flex min-w-0 has-[[aria-expanded=true]]:z-20">
      <article className={`flex w-full flex-col gap-2 [overflow-wrap:anywhere] ${GLASS_CARD_CLASS}`}>
        <div className="flex items-start gap-2">
          <h2 className="min-w-0 flex-1 text-lg font-bold">
            <bdi>{branch.name}</bdi>
          </h2>
          <div className="-me-2 -mt-2 shrink-0">
            <CardMenu
              id={menuId}
              label={`Actions for ${branch.name}`}
              items={[
                { label: "Edit", onSelect: onEdit },
                { label: "Remove", onSelect: onRemove, isDanger: true },
              ]}
            />
          </div>
        </div>
        {branch.address && (
          <p dir="auto" className={`user-text text-sm ${DARK_MUTED_TEXT_CLASS}`}>
            {branch.address}
          </p>
        )}
        {branch.google_maps_url && <MapLink url={branch.google_maps_url} />}
      </article>
    </li>
  );
}
