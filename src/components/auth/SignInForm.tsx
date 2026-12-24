/**
 * The sign-in form: email + password. It has no box of its own and sits directly on the
 * background video, so its heading and field labels are visible to screen readers only, and
 * the text outside the inputs is white with a shadow (same as other text over the video).
 * Starting a new account is not done here: the page's top bar has the "Sign up" button.
 */

import type { FormEvent, ReactElement } from "react";
import { useTranslation } from "react-i18next";

import { useLogin } from "../../hooks/useLogin";
import { AuthButton } from "../ui/AuthButton";
import { FormField } from "../ui/FormField";
import { PasswordField } from "../ui/PasswordField";

/** Keeps text readable on the moving video; the same shadow the app uses for other text over it. */
const VIDEO_TEXT_SHADOW_CLASS = "[text-shadow:0_1px_6px_rgba(0,0,0,0.6)]";

/**
 * The email and password inputs are 30% narrower than the rest of the form (70% of its width),
 * centred, and the "Forgot password?" row under them has the same width, so the link's end edge
 * is the password field's end edge. The width is a share of the form, so it holds on every
 * screen size; `self-center` centres it in both left-to-right and right-to-left layouts.
 */
const CREDENTIAL_FIELDS_WIDTH_CLASS = "w-[70%] self-center";

/**
 * The email and password inputs get a 2 px border instead of the 1 px one `FormField` and
 * `PasswordField` give every input; the colour stays the shared mint (and pine on focus). It is set
 * here, on the wrapper around the two fields, so the same components look unchanged on other pages.
 * `[&_input]` makes it a descendant selector (`wrapper input`), which is more specific than the
 * fields' own `border` class, so the 2 px wins regardless of the order the CSS is written in.
 */
const CREDENTIAL_FIELDS_BORDER_CLASS = "[&_input]:border-2";

interface SignInFormProps {
  onForgotPassword: () => void;
}

export function SignInForm({ onForgotPassword }: SignInFormProps): ReactElement {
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

      <div
        className={`flex flex-col gap-4 ${CREDENTIAL_FIELDS_WIDTH_CLASS} ${CREDENTIAL_FIELDS_BORDER_CLASS}`}
      >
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
      </div>

      {state.status === "error" && (
        <p className={`text-sm text-red-400 ${VIDEO_TEXT_SHADOW_CLASS}`}>{state.message}</p>
      )}

      <div className={`flex justify-end text-sm ${CREDENTIAL_FIELDS_WIDTH_CLASS}`}>
        <button
          type="button"
          onClick={onForgotPassword}
          className={`font-medium text-white underline decoration-transparent underline-offset-2 transition-colors hover:decoration-current ${VIDEO_TEXT_SHADOW_CLASS}`}
        >
          {t("signIn.forgotPassword")}
        </button>
      </div>

      <AuthButton type="submit" fullWidth={false} disabled={isLoading}>
        {isLoading ? t("signIn.submitting") : t("signIn.submit")}
      </AuthButton>
    </form>
  );
}
