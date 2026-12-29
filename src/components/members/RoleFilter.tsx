/** The Members page's role filter: one pill button each for everyone, players, coaches and admins. */

import type { ReactElement } from "react";

import type { MemberRole } from "../../api/managerMembersApi";
import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";

/** "" is everyone, including members whose role has no button of its own (parents). */
const ROLE_OPTIONS: ReadonlyArray<{ role: MemberRole | ""; label: string }> = [
  { role: "", label: "All" },
  { role: "player", label: "Players" },
  { role: "coach", label: "Coaches" },
  { role: "admin", label: "Admins" },
];

/**
 * The look of a role pill button, shared with the Add member page's role choice.
 *
 * @param isSelected - Whether the pill is the chosen one.
 * @returns The button's classes.
 */
export function pillClassName(isSelected: boolean): string {
  // Near-black on mint, not white: white on mint is below the 4.5:1 contrast that small text needs.
  const look = isSelected
    ? "border border-mint bg-mint text-neutral-950"
    : `text-white hover:border-white/50 ${DARK_GLASS_CLASS}`;
  return `h-11 shrink-0 whitespace-nowrap rounded-full px-3.5 text-sm font-bold ${look} ${DARK_FOCUS_RING_CLASS}`;
}

interface RoleFilterProps {
  /** The chosen role, "" for everyone. */
  role: MemberRole | "";
  onRoleChange: (role: MemberRole | "") => void;
}

/**
 * The filter buttons, in one row that scrolls sideways when the screen is too narrow for it.
 *
 * @param props - The chosen role and what choosing another does.
 * @returns The group of buttons.
 */
export function RoleFilter({ role, onRoleChange }: RoleFilterProps): ReactElement {
  return (
    // The padding and matching negative margin keep the focus ring from being cut off by the scrolling box.
    <div
      role="group"
      aria-label="Filter by role"
      className="-m-1.5 flex gap-2 overflow-x-auto p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {ROLE_OPTIONS.map((option) => (
        <button
          key={option.role}
          type="button"
          aria-pressed={option.role === role}
          onClick={() => onRoleChange(option.role)}
          className={pillClassName(option.role === role)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
