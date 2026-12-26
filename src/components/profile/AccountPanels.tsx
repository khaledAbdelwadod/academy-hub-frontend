/** The three panels of the Account window: My Profile, Account Info and Change Password. */

import type { ReactElement, ReactNode } from "react";

import type { AuthUser } from "../../api/authApi";
import { useOwnProfile } from "../../hooks/useOwnProfile";
import type { OwnProfileState } from "../../hooks/useOwnProfile";
import { DARK_ERROR_TEXT_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { AccountInfoDetails } from "./AccountInfoDetails";
import { AccountPanel } from "./AccountPanel";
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
 * One under the other on phones and tablets, side by side from `lg`. The profile is fetched once and shared,
 * so a saved change shows in Account Info too.
 *
 * @returns The three panels.
 */
export function AccountPanels(): ReactElement {
  const { state, setProfile } = useOwnProfile();

  return (
    <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3 lg:items-start">
      <AccountPanel title="My Profile">
        <LoadedProfile state={state} loadingText="Loading your profile…">
          {(profile) => (
            <div className="flex flex-col gap-5">
              <AvatarUploader />
              <ProfileForm profile={profile} onSaved={setProfile} />
            </div>
          )}
        </LoadedProfile>
      </AccountPanel>

      <AccountPanel title="Account Info">
        <LoadedProfile state={state} loadingText="Loading…">
          {(profile) => <AccountInfoDetails profile={profile} />}
        </LoadedProfile>
      </AccountPanel>

      <AccountPanel title="Change Password">
        <ChangePasswordForm />
      </AccountPanel>
    </div>
  );
}
