/** The first card of the row: who is signed in, their role, and the account actions. */

import { useId } from "react";
import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import { useLogout } from "../../hooks/useLogout";
import type { AccountWindowName } from "../profile/AccountWindows";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { CARD_FOCUS_RING_CLASS, CARD_PADDING_CLASS, CARD_SURFACE_CLASS } from "./cardStyles";

const ACTION_ROW_CLASS = `flex min-h-[52px] w-full items-center border-b border-white/10 px-2 text-start text-base font-medium transition-colors hover:bg-white/10 ${CARD_FOCUS_RING_CLASS}`;

interface AccountCardProps {
  user: AuthUser;
  /** The user's roles at the current academy; empty on www, where no role chip is shown. */
  roles: string[];
  /** Opens an account window over the cards; `opener` is the button that gets focus back on close. */
  onOpenWindow: (name: AccountWindowName, opener: HTMLElement) => void;
}

interface WindowAction {
  window: AccountWindowName;
  label: string;
}

const WINDOW_ACTIONS: WindowAction[] = [
  { window: "profile", label: "My Profile" },
  { window: "account", label: "Account Info" },
  { window: "password", label: "Change Password" },
];

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** The user's uploaded picture, or their initials on a coloured circle. */
function Avatar({ user }: { user: AuthUser }): ReactElement {
  const initials = `${user.first_name.charAt(0)}${user.last_name.charAt(0)}`.toUpperCase();

  return (
    <span
      aria-hidden="true"
      className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-sand to-coral text-3xl font-semibold text-white"
    >
      {user.avatar ? <img src={user.avatar} alt="" className="size-full object-cover" /> : initials}
    </span>
  );
}

/**
 * The account card: picture or initials, name, role chip, and the four account actions.
 *
 * The first action carries `data-card-focus`, so it is where keyboard focus lands when the row moves here.
 *
 * @param props - The signed-in user, their academy roles, and how to open an account window.
 * @returns The card.
 */
export function AccountCard({ user, roles, onOpenWindow }: AccountCardProps): ReactElement {
  const nameId = useId();
  const logOut = useLogout();

  return (
    <section aria-labelledby={nameId} className={CARD_SURFACE_CLASS}>
      <div className={`flex min-h-0 flex-1 flex-col overflow-y-auto overflow-x-hidden ${CARD_PADDING_CLASS}`}>
        <div className="flex flex-col items-start pb-6">
          <Avatar user={user} />
          <h2 id={nameId} className="mb-2 mt-4 text-[1.375rem] font-semibold leading-tight [overflow-wrap:anywhere]">
            <span className="sr-only">Account: </span>
            {user.first_name} {user.last_name}
          </h2>
          {roles.length > 0 && (
            <span
              className={`rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium uppercase tracking-wide ${DARK_MUTED_TEXT_CLASS}`}
            >
              {roles.map(capitalize).join(" · ")}
            </span>
          )}
        </div>

        <ul className="mt-auto border-t border-white/10 [&>li:last-child>button]:border-b-0">
          {WINDOW_ACTIONS.map((action, index) => (
            <li key={action.window}>
              <button
                type="button"
                data-card-focus={index === 0 ? true : undefined}
                onClick={(event) => onOpenWindow(action.window, event.currentTarget)}
                className={ACTION_ROW_CLASS}
              >
                {action.label}
              </button>
            </li>
          ))}
          <li>
            <button type="button" onClick={logOut} className={ACTION_ROW_CLASS}>
              Log out
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}
