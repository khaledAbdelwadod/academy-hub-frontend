/** A labeled text input. Light theme by default (white bg, mint border); the
 * still-dark login/register/forgot pages opt into the original dark-glass styling, and the
 * Account window's panels into "glass". */

import type { InputHTMLAttributes, ReactElement, ReactNode } from "react";
import { useTranslation } from "react-i18next";

import { DARK_INPUT_CLASS, DARK_LABEL_CLASS, DARK_MUTED_TEXT_CLASS } from "./darkGlass";

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  /** Text, or text with its direction isolated (a question someone typed). */
  label: ReactNode;
  optional?: boolean;
  theme?: "light" | "dark" | "glass";
  /** Hide the label visually but keep it for screen readers (the input stays labelled). */
  hideLabel?: boolean;
}

const THEME_CLASSES: Record<"light" | "dark" | "glass", { label: string; optional: string; input: string }> = {
  glass: { label: DARK_LABEL_CLASS, optional: DARK_MUTED_TEXT_CLASS, input: DARK_INPUT_CLASS },
  light: {
    label: "text-black/80",
    optional: "text-black/40",
    input:
      "border-mint bg-white text-black placeholder:text-gray-400 focus:border-pine focus:outline-none focus-visible:ring-2 focus-visible:ring-pine/30",
  },
  dark: {
    label: "text-white/90",
    optional: "text-white/65",
    input:
      "border-white/30 bg-white/20 text-white placeholder:text-white/60 focus:border-coral focus:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-coral/40",
  },
};

export function FormField({
  label,
  optional,
  id,
  theme = "light",
  hideLabel = false,
  ...inputProps
}: FormFieldProps): ReactElement {
  const { t } = useTranslation();
  const classes = THEME_CLASSES[theme];

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className={`text-xs font-bold uppercase tracking-wider ${classes.label} ${hideLabel ? "sr-only" : ""}`}
      >
        {label}
        {optional && (
          <span className={`ms-1 font-medium normal-case tracking-normal ${classes.optional}`}>
            {t("common:field.optional")}
          </span>
        )}
      </label>
      <input
        id={id}
        {...inputProps}
        className={`w-full rounded-xl border px-3.5 py-3 text-sm transition-colors ${classes.input}`}
      />
    </div>
  );
}
