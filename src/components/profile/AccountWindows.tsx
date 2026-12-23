/** The three account windows (My Profile, Account Info, Change Password) that open over the card row. */

import type { ReactElement } from "react";

import { useEscapeKey } from "../../hooks/useEscapeKey";
import { AccountInfoModal } from "./AccountInfoModal";
import { ChangePasswordModal } from "./ChangePasswordModal";
import { ProfileModal } from "./ProfileModal";

export type AccountWindowName = "profile" | "account" | "password";

interface AccountWindowsProps {
  /** The window to show, or null for none. */
  name: AccountWindowName | null;
  onClose: () => void;
}

/**
 * Show the account window that is currently open, and close it when Esc is pressed.
 *
 * @param props - Which window is open (if any) and how to close it.
 * @returns The open window, or nothing.
 */
export function AccountWindows({ name, onClose }: AccountWindowsProps): ReactElement | null {
  useEscapeKey(onClose, name !== null);

  if (name === "profile") return <ProfileModal onClose={onClose} />;
  if (name === "account") return <AccountInfoModal onClose={onClose} />;
  if (name === "password") return <ChangePasswordModal onClose={onClose} />;
  return null;
}
