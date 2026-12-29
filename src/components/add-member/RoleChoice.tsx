/** "Add as": the role the next person is added or invited with. */

import type { ReactElement } from "react";

import type { MemberRole } from "../../api/managerMembersApi";
import { MEMBER_ROLE_OPTIONS } from "../../utils/memberLabels";
import { pillClassName } from "../members";

interface RoleChoiceProps {
  role: MemberRole;
  onRoleChange: (role: MemberRole) => void;
}

/**
 * One pill button per role; the chosen one is mint and ticked.
 *
 * @param props - The chosen role and what choosing another does.
 * @returns The group of buttons.
 */
export function RoleChoice({ role, onRoleChange }: RoleChoiceProps): ReactElement {
  return (
    <div role="group" aria-labelledby="add-as-label" className="flex flex-wrap items-center gap-2">
      <span id="add-as-label" className="text-sm font-bold text-white">
        Add as
      </span>
      {MEMBER_ROLE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === role}
          onClick={() => onRoleChange(option.value)}
          className={pillClassName(option.value === role)}
        >
          {option.value === role && <span aria-hidden="true">✓ </span>}
          {option.label}
        </button>
      ))}
    </div>
  );
}
