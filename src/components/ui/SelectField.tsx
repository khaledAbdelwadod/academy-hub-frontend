/** A labeled dropdown, styled to match FormField: light by default, or "glass" on a dark panel. */

import type { ReactElement, SelectHTMLAttributes } from "react";
import { useTranslation } from "react-i18next";

import { DARK_INPUT_CLASS, DARK_LABEL_CLASS, DARK_MUTED_TEXT_CLASS } from "./darkGlass";

const THEME_CLASSES: Record<"light" | "glass", { label: string; optional: string; select: string }> = {
  light: {
    label: "text-black/80",
    optional: "text-black/40",
    select:
      "border-mint bg-white text-black focus:border-pine focus:outline-none focus-visible:ring-2 focus-visible:ring-pine/30",
  },
  glass: {
    label: DARK_LABEL_CLASS,
    optional: DARK_MUTED_TEXT_CLASS,
    select: `${DARK_INPUT_CLASS} [&>option]:bg-neutral-900`,
  },
};

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: ReadonlyArray<{ value: string; label: string }>;
  /** Text of the empty first option (value ""); defaults to a translated "Select…". Pass null for no empty option. */
  placeholder?: string | null;
  optional?: boolean;
  theme?: "light" | "glass";
}

export function SelectField({
  label,
  options,
  placeholder,
  optional,
  id,
  theme = "light",
  ...selectProps
}: SelectFieldProps): ReactElement {
  const { t } = useTranslation();
  const classes = THEME_CLASSES[theme];
  const resolvedPlaceholder = placeholder === null ? null : (placeholder ?? t("common:select.placeholder"));

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={`text-xs font-bold uppercase tracking-wider ${classes.label}`}>
        {label}
        {optional && (
          <span className={`ms-1 font-medium normal-case tracking-normal ${classes.optional}`}>
            {t("common:field.optional")}
          </span>
        )}
      </label>
      <select
        id={id}
        {...selectProps}
        className={`w-full rounded-xl border px-3.5 py-3 text-sm transition-colors ${classes.select}`}
      >
        {resolvedPlaceholder !== null && <option value="">{resolvedPlaceholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
