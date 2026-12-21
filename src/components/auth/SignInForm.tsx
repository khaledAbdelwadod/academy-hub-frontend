/**
 * The sign-in form: email + password. It has no box of its own and sits directly on the
 * background video, so its heading and field labels are visible to screen readers only, and
 * the text outside the inputs is white with a shadow (same as other text over the video).
 */

import type { FormEvent, ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { useLogin } from "../../hooks/useLogin";
import { AuthButton } from "../ui/AuthButton";
import { FormField } from "../ui/FormField";
import { PasswordField } from "../ui/PasswordField";

/** Keeps text readable on the moving video; the same shadow the app uses for other text over it. */
const VIDEO_TEXT_SHADOW_CLASS = "[text-shadow:0_1px_6px_rgba(0,0,0,0.6)]";

interface SignInFormProps {
  onForgotPassword: () => void;
  onSwitchToRegister: () => void;
}

export function SignInForm({ onForgotPassword, onSwitchToRegister }: SignInFormProps): ReactElement {
  const { t } = useTranslation("auth");
  const [state, submit] = useLogin();

  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    submit(String(data.get("email") ?? ""), String(data.get("password") ?? ""));
  }

  const isLoading = state.status === "loading";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h2 className="sr-only">{t("signIn.heading")}</h2>

      <FormField
        id="si-email"
        name="email"
        label={t("signIn.emailLabel")}
        hideLabel
        type="email"
        placeholder={t("signIn.emailPlaceholder")}
        autoComplete="email"
        required
      />
      <PasswordField
        name="password"
        label={t("signIn.passwordLabel")}
        hideLabel
        placeholder="••••••••••"
        autoComplete="current-password"
        required
      />

      {state.status === "error" && (
        <p className={`text-sm text-red-400 ${VIDEO_TEXT_SHADOW_CLASS}`}>{state.message}</p>
      )}

      <div className="flex items-center justify-between text-sm">
        <label className={`flex items-center gap-2 text-white ${VIDEO_TEXT_SHADOW_CLASS}`}>
          <input type="checkbox" className="size-3.5 accent-mint" />
          {t("signIn.keepSignedIn")}
        </label>
        <button
          type="button"
          onClick={onForgotPassword}
          className={`text-white underline decoration-transparent underline-offset-2 transition-colors hover:decoration-current ${VIDEO_TEXT_SHADOW_CLASS}`}
        >
          {t("signIn.forgotPassword")}
        </button>
      </div>

      <AuthButton type="submit" fullWidth={false} disabled={isLoading}>
        {isLoading ? t("signIn.submitting") : t("signIn.submit")}
      </AuthButton>

      <p className={`mt-1 text-center text-sm text-white ${VIDEO_TEXT_SHADOW_CLASS}`}>
        {t("signIn.newToAcademyHub")}{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className={`font-bold text-white underline decoration-transparent underline-offset-2 transition-colors hover:decoration-current ${VIDEO_TEXT_SHADOW_CLASS}`}
        >
          {t("signIn.createAccount")}
        </button>
      </p>
    </form>
  );
}
