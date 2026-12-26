/** The primary call-to-action button. Mint-filled, white text, everywhere in the app now;
 * the "dark" gradient theme is kept in case a dark surface is needed again later, and "glass" is
 * the mint button with a white focus ring for dark panels. */

import type { ButtonHTMLAttributes, ReactElement } from "react";

interface AuthButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Full-width by default; set false for a compact, half-width button. */
  fullWidth?: boolean;
  theme?: "light" | "dark" | "glass";
}

const THEME_CLASSES: Record<"light" | "dark" | "glass", string> = {
  glass: "bg-mint text-white hover:bg-mint/85 focus-visible:ring-white",
  light:
    "bg-mint text-white shadow-[0_10px_20px_-10px_rgba(69,161,115,0.6)] hover:-translate-y-0.5 hover:bg-mint/85 hover:shadow-[0_14px_24px_-10px_rgba(69,161,115,0.7)] focus-visible:ring-pine/40 disabled:hover:shadow-[0_10px_20px_-10px_rgba(69,161,115,0.6)]",
  dark: "bg-gradient-to-b from-sand to-coral text-white shadow-[0_14px_26px_-10px_rgba(231,111,81,0.55)] hover:-translate-y-0.5 hover:shadow-[0_18px_30px_-10px_rgba(231,111,81,0.65)] focus-visible:ring-coral/50 disabled:hover:shadow-[0_14px_26px_-10px_rgba(231,111,81,0.55)]",
};

export function AuthButton({
  className = "",
  children,
  fullWidth = true,
  theme = "light",
  ...buttonProps
}: AuthButtonProps): ReactElement {
  const widthClass = fullWidth ? "w-full" : "w-1/2 self-center";

  return (
    <button
      {...buttonProps}
      className={`mt-1.5 rounded-xl px-4 py-3.5 text-sm font-bold transition-transform focus-visible:outline-none focus-visible:ring-2 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 ${THEME_CLASSES[theme]} ${widthClass} ${className}`}
    >
      {children}
    </button>
  );
}
