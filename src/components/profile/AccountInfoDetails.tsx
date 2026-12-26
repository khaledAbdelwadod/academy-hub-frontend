/** The signed-in user's read-only account info. */

import type { ReactElement } from "react";

import type { AuthUser } from "../../api/authApi";
import { DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";

/** A date and time in the browser's format, or "Never" when there is none. */
function formatDateTime(value: string | null): string {
  return value ? new Date(value).toLocaleString() : "Never";
}

function yesNo(value: boolean): string {
  return value ? "Yes" : "No";
}

/** The labels and values shown, in order. */
function listDetails(profile: AuthUser): ReadonlyArray<{ label: string; value: string }> {
  return [
    { label: "Email", value: profile.email },
    { label: "Email verified", value: yesNo(profile.email_verified) },
    { label: "Phone verified", value: yesNo(profile.phone_verified) },
    { label: "Account active", value: yesNo(profile.is_active) },
    { label: "Staff access", value: yesNo(profile.is_staff) },
    { label: "Super admin", value: yesNo(profile.is_superuser) },
    { label: "Member since", value: formatDateTime(profile.created_at) },
    { label: "Last login", value: formatDateTime(profile.last_login) },
  ];
}

/**
 * Show the account info as a list of labels and values.
 *
 * @param props - The profile to show.
 * @returns The list.
 */
export function AccountInfoDetails({ profile }: { profile: AuthUser }): ReactElement {
  return (
    <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
      {listDetails(profile).map((detail) => (
        <div key={detail.label} className="min-w-0 border-b border-white/10 pb-2">
          <dt className={`text-xs font-bold uppercase tracking-wider ${DARK_MUTED_TEXT_CLASS}`}>
            {detail.label}
          </dt>
          <dd className="mt-1 text-sm [overflow-wrap:anywhere]">{detail.value}</dd>
        </div>
      ))}
    </dl>
  );
}
