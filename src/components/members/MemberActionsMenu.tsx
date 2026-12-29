/** The "⋮" menu on a member's card: change the role, suspend or activate, remove. */

import { useRef, useState } from "react";
import type { ReactElement, RefObject } from "react";

import type { ManagerMemberRow } from "../../api/managerMembersApi";
import type { MemberActions } from "../../hooks/useMemberActions";
import { useDismissLayer } from "../../hooks/useDismissLayer";
import { MEMBER_ROLE_OPTIONS } from "../../utils/memberLabels";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";

/** What a member's card can do: this menu's items, and cancelling an invitation (the card's own button). */
export type MemberCardActions = Pick<
  MemberActions,
  "changeRole" | "toggleStatus" | "remove" | "cancelInvitation" | "cancellingIds"
>;

interface MenuItem {
  label: string;
  onSelect: () => void;
  isDanger?: boolean;
}

/** A parent's role is tied to a child, so it is not offered for change. */
function menuItems(member: ManagerMemberRow, actions: MemberCardActions): MenuItem[] {
  const roleItems =
    member.role === "parent"
      ? []
      : MEMBER_ROLE_OPTIONS.filter((option) => option.value !== member.role).map((option) => ({
          label: `Make ${option.label.toLowerCase()}`,
          onSelect: () => actions.changeRole(member, option.value),
        }));
  return [
    ...roleItems,
    { label: member.status === "active" ? "Suspend" : "Activate", onSelect: () => actions.toggleStatus(member) },
    { label: "Remove", onSelect: () => actions.remove(member), isDanger: true },
  ];
}

interface MenuListProps {
  items: MenuItem[];
  triggerRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}

/** The open list. It closes on Esc (focus returns to the button), a press outside or focus leaving. */
function MenuList({ items, triggerRef, onClose }: MenuListProps): ReactElement {
  const layerRef = useRef<HTMLDivElement>(null);
  useDismissLayer({
    layerRef,
    triggerRef,
    onDismiss: (reason) => {
      if (reason === "escape") triggerRef.current?.focus();
      onClose();
    },
  });

  return (
    <div
      ref={layerRef}
      className="absolute end-0 top-[calc(100%+4px)] w-44 overflow-hidden rounded-xl border border-white/15 bg-neutral-900 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.6)]"
    >
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => {
            // Focus goes back to the button before the item disappears, so the keyboard keeps its place.
            triggerRef.current?.focus();
            onClose();
            item.onSelect();
          }}
          className={`block min-h-11 w-full px-4 text-start text-sm font-bold hover:bg-white/10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white ${
            item.isDanger ? "text-red-300" : "text-white"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

interface MemberActionsMenuProps {
  member: ManagerMemberRow;
  actions: MemberCardActions;
}

/**
 * The button and, when open, its menu.
 *
 * @param props - The member and what each item does.
 * @returns The menu.
 */
export function MemberActionsMenu({ member, actions }: MemberActionsMenuProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Actions for ${member.first_name} ${member.last_name}`}
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
        className={`flex size-11 items-center justify-center rounded-full text-white/70 hover:bg-white/10 hover:text-white ${DARK_FOCUS_RING_CLASS}`}
      >
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-5" aria-hidden="true">
          <circle cx="10" cy="4" r="1.6" />
          <circle cx="10" cy="10" r="1.6" />
          <circle cx="10" cy="16" r="1.6" />
        </svg>
      </button>

      {isOpen && (
        <MenuList items={menuItems(member, actions)} triggerRef={triggerRef} onClose={() => setIsOpen(false)} />
      )}
    </div>
  );
}
