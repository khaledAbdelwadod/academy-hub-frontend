/** The three panels of the Account window's settings view: My Profile, Account Info and Change Password. */

import { useEffect, useRef } from "react";
import type { ReactElement, ReactNode, RefObject } from "react";

import type { AuthUser } from "../../api/authApi";
import { useOwnProfile } from "../../hooks/useOwnProfile";
import type { OwnProfileState } from "../../hooks/useOwnProfile";
import { DARK_ERROR_TEXT_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { AccountInfoDetails } from "./AccountInfoDetails";
import { AccountPanel } from "./AccountPanel";
import type { AccountPanelId } from "./accountPanelList";
import { AvatarUploader } from "./AvatarUploader";
import { ChangePasswordForm } from "./ChangePasswordForm";
import { ProfileForm } from "./ProfileForm";

interface LoadedProfileProps {
  state: OwnProfileState;
  loadingText: string;
  /** Draws the content once the profile has arrived. */
  children: (profile: AuthUser) => ReactNode;
}

/** The loading and error states of the profile, or the content built from it. */
function LoadedProfile({ state, loadingText, children }: LoadedProfileProps): ReactElement {
  if (state.status === "loading") {
    return <p className={`py-10 text-center ${DARK_MUTED_TEXT_CLASS}`}>{loadingText}</p>;
  }
  if (state.status === "error") {
    return <p className={`py-10 text-center ${DARK_ERROR_TEXT_CLASS}`}>{state.message}</p>;
  }
  return <>{children(state.profile)}</>;
}

/**
 * Scroll a panel into view and focus its heading (not a field, so a phone's keyboard does not pop up).
 * It runs again once the profile has loaded, because the panels above grow and push the panel down.
 */
function useRevealPanel(
  gridRef: RefObject<HTMLDivElement | null>,
  panel: AccountPanelId | null,
  isLoading: boolean,
): void {
  useEffect(() => {
    const section = gridRef.current?.querySelector<HTMLElement>(`[data-panel="${panel}"]`);
    if (!section) return;
    section.querySelector<HTMLElement>("h3")?.focus({ preventScroll: true });
    section.scrollIntoView({ block: "start", inline: "nearest" });
  }, [gridRef, panel, isLoading]);
}

/**
 * One under the other on phones and tablets, side by side from `lg`. The profile is fetched once and shared,
 * so a saved change shows in Account Info too.
 *
 * @param props - The panel to bring into view and focus, or null to leave the scroll and focus alone.
 * @returns The three panels.
 */
export function AccountPanels({
  panelToReveal,
}: {
  panelToReveal: AccountPanelId | null;
}): ReactElement {
  const { state, setProfile } = useOwnProfile();
  const gridRef = useRef<HTMLDivElement>(null);
  useRevealPanel(gridRef, panelToReveal, state.status === "loading");

  return (
    <div ref={gridRef} className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
      <AccountPanel id="profile">
        <LoadedProfile state={state} loadingText="Loading your profile…">
          {(profile) => (
            <div className="flex flex-col gap-5">
              <AvatarUploader />
              <ProfileForm profile={profile} onSaved={setProfile} />
            </div>
          )}
        </LoadedProfile>
      </AccountPanel>

      <AccountPanel id="info">
        <LoadedProfile state={state} loadingText="Loading…">
          {(profile) => <AccountInfoDetails profile={profile} />}
        </LoadedProfile>
      </AccountPanel>

      <AccountPanel id="password">
        <ChangePasswordForm />
      </AccountPanel>
    </div>
  );
}
