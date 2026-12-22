/**
 * The login page's fixed top bar: the "Sign up" button at the start (left in English, right in
 * Arabic), shown only while the sign-in panel is showing, and the language switch at the end.
 */

import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { LanguageSwitcher } from "../ui/LanguageSwitcher";

/**
 * A red pill (`red-600`, with a matching red shadow) with white text, so it stands out on any
 * video and is clearly different from the green "Sign in" button. Hover and lift follow the app's
 * primary button (`AuthButton`); the focus ring is white because the dark-green ring `AuthButton`
 * uses can't be seen over a video.
 */
const SIGN_UP_BUTTON_CLASSES =
  "flex items-center justify-center whitespace-nowrap rounded-full bg-red-600 px-4 py-1.5 text-sm font-bold text-white shadow-[0_10px_20px_-10px_rgba(220,38,38,0.6)] transition-transform hover:-translate-y-0.5 hover:bg-red-600/85 hover:shadow-[0_14px_24px_-10px_rgba(220,38,38,0.7)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white active:translate-y-0";

interface AuthTopBarProps {
  /** Whether the "Sign up" button is shown (true while the sign-in panel is showing). */
  isSignUpVisible: boolean;
  /** Called when the "Sign up" button is pressed. */
  onSignUp: () => void;
}

/**
 * The top bar of the login page. Both ends are flex items of one row, so they sit on the same
 * line at the same height and can never overlap, even at 320 px. The row itself ignores the
 * pointer, so it never blocks the page under the empty space between the two ends.
 */
export function AuthTopBar({ isSignUpVisible, onSignUp }: AuthTopBarProps): ReactElement {
  const { t } = useTranslation("auth");

  return (
    <div className="pointer-events-none fixed inset-x-4 top-4 z-10 flex items-stretch justify-between gap-3">
      <div className="pointer-events-auto flex">
        {isSignUpVisible && (
          <button type="button" onClick={onSignUp} className={SIGN_UP_BUTTON_CLASSES}>
            {t("signIn.signUp")}
          </button>
        )}
      </div>
      <div className="pointer-events-auto flex">
        <LanguageSwitcher />
      </div>
    </div>
  );
}
