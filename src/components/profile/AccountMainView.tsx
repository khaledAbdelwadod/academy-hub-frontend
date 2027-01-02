/** The first thing the Account window shows: name, role, picture and the list of account actions. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import { DARK_FOCUS_RING_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { ACCOUNT_PANEL_IDS, ACCOUNT_PANEL_TITLES } from "./accountPanelList";
import type { AccountPanelId } from "./accountPanelList";
import { ProfilePicture } from "./ProfilePicture";

/** One full-width row of the list; the focus ring is drawn inside so the card never clips it. */
const ROW_CLASS =
  "flex min-h-[52px] w-full items-center px-3 text-start text-base font-medium transition-colors " +
  `hover:bg-white/10 ${DARK_FOCUS_RING_CLASS} focus-visible:-outline-offset-3`;

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** The person's name, with the role chip under it when they have a role. */
function NameAndRoles({ user, roles }: { user: AuthUser; roles: string[] }): ReactElement {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <h2 className="text-[1.375rem] font-semibold leading-tight [overflow-wrap:anywhere]">
        <bdi>
          {user.first_name} {user.last_name}
        </bdi>
      </h2>
      {roles.length > 0 && (
        <span
          className={`rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wide ${DARK_MUTED_TEXT_CLASS}`}
        >
          {roles.map(capitalize).join(" · ")}
        </span>
      )}
    </div>
  );
}

interface AccountActionsProps {
  /** The panel the user has just come back from; its button gets focus again. */
  leftPanel: AccountPanelId | null;
  onOpen: (panel: AccountPanelId) => void;
  onLogOut: () => void;
}

/** The rows: one per settings panel, then Log out. */
function AccountActions({ leftPanel, onOpen, onLogOut }: AccountActionsProps): ReactElement {
  const listRef = useRef<HTMLUListElement>(null);
  const [panelToFocus] = useState(leftPanel);

  // Only when focus was lost with the settings view: never take it from the rail or another window.
  useEffect(() => {
    if (panelToFocus === null || document.activeElement !== document.body) return;
    listRef.current
      ?.querySelector<HTMLButtonElement>(`[data-panel="${panelToFocus}"]`)
      ?.focus({ preventScroll: true });
  }, [panelToFocus]);

  return (
    <ul
      ref={listRef}
      role="list"
      className="w-full shrink-0 divide-y divide-white/10 border-y border-white/10"
    >
      {ACCOUNT_PANEL_IDS.map((id) => (
        <li key={id}>
          <button type="button" data-panel={id} onClick={() => onOpen(id)} className={ROW_CLASS}>
            {ACCOUNT_PANEL_TITLES[id]}
          </button>
        </li>
      ))}
      <li>
        <button type="button" onClick={onLogOut} className={ROW_CLASS}>
          Log out
        </button>
      </li>
    </ul>
  );
}

interface AccountMainViewProps extends AccountActionsProps {
  user: AuthUser;
  /** The user's roles at the current academy; empty on www, where no role chip is shown. */
  roles: string[];
}

/**
 * The main view of the Account window.
 *
 * @param props - The signed-in user, their roles, and what the rows do.
 * @returns The name and role, the picture and the list.
 */
export function AccountMainView({ user, roles, ...actions }: AccountMainViewProps): ReactElement {
  return (
    <>
      <NameAndRoles user={user} roles={roles} />
      <ProfilePicture user={user} />
      <AccountActions {...actions} />
    </>
  );
}
