/**
 * The card holding the sign-in, register, forgot-password, and OTP panels. The register,
 * forgot-password, and OTP panels sit in a frosted-glass box; the sign-in panel has no box
 * and sits directly on the background video. The page owns which panel is showing (`mode`),
 * because its top bar shows the "Sign up" button only for the sign-in panel.
 */

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

import { logger } from "../../utils/logger";
import { ForgotPasswordForm } from "./ForgotPasswordForm";
import { OtpForm } from "./OtpForm";
import { RegisterForm } from "./RegisterForm";
import { SignInForm } from "./SignInForm";

/** The panel the card is showing. */
export type AuthMode = "signin" | "register" | "forgot" | "otp";

interface AuthCardProps {
  /** The panel to show. */
  mode: AuthMode;
  /** Called when a panel asks to move to another one (back links, registered, forgot password). */
  onModeChange: (mode: AuthMode) => void;
}

/** The visible box: rounded corners, green border, translucent white fill, shadow and blur. */
const FROSTED_GLASS_CLASSES =
  "rounded-[22px] border-mint bg-white/40 shadow-[0_24px_50px_-22px_rgba(0,0,0,0.35)] backdrop-blur-2xl";

/**
 * The sign-in panel's "no box". The border stays, transparent, only so the form keeps exactly
 * the width and position it had inside the box (the 1px border takes layout space).
 */
const NO_BOX_CLASSES = "border-transparent";

function preventSubmit(mode: AuthMode) {
  return (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    logger.debug("Auth form submitted (not yet wired to an endpoint)", { mode });
  };
}

export function AuthCard({ mode, onModeChange }: AuthCardProps): ReactElement {
  const [pendingEmail, setPendingEmail] = useState("");

  function handleRegistered(email: string): void {
    setPendingEmail(email);
    onModeChange("otp");
  }

  const cardWidthClass = mode === "register" ? "max-w-[720px]" : "max-w-[448px]";
  const boxClasses = mode === "signin" ? NO_BOX_CLASSES : FROSTED_GLASS_CLASSES;

  return (
    <div
      className={`relative w-full border px-5 py-6 transition-[max-width] duration-300 sm:px-8 sm:py-8 ${boxClasses} ${cardWidthClass}`}
    >
      <div key={mode}>
        {mode === "signin" && <SignInForm onForgotPassword={() => onModeChange("forgot")} />}
        {mode === "register" && (
          <RegisterForm onRegistered={handleRegistered} onSwitchToSignIn={() => onModeChange("signin")} />
        )}
        {mode === "forgot" && (
          <ForgotPasswordForm
            onSubmit={preventSubmit("forgot")}
            onBackToSignIn={() => onModeChange("signin")}
          />
        )}
        {mode === "otp" && <OtpForm email={pendingEmail} onBack={() => onModeChange("register")} />}
      </div>
    </div>
  );
}
