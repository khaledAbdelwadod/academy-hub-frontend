/** A person's phone and email on their card: one row each, with a line icon, as links or as plain text. */

import type { ReactElement, ReactNode } from "react";

import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { LineIcon } from "../ui/LineIcon";

const PHONE_SHAPE = (
  <path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5A15 15 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z" />
);

const MAIL_SHAPE = (
  <>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" />
    <path d="m4 7.5 8 6 8-6" />
  </>
);

/** The address of a `tel:` link: the number's digits and leading plus only. */
function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** The address of a `mailto:` link; encoding stops an odd address from adding a subject or other fields. */
function mailHref(email: string): string {
  return `mailto:${encodeURIComponent(email).replace(/%40/g, "@")}`;
}

const ROW_CLASS = "flex min-h-9 min-w-0 items-center gap-1.5 rounded-lg px-1 text-[13px] sm:text-sm";

interface ContactRowProps {
  /** Left out for a value shown as plain text. */
  href?: string | undefined;
  /** The full value, shown on hover when the row cuts it off. */
  title?: string;
  icon: ReactNode;
  value: string;
}

/**
 * One contact value on one line. Only the value is forced left to right, so the icon and the row still start
 * on the right in Arabic.
 */
function ContactRow({ href, title, icon, value }: ContactRowProps): ReactElement {
  const content = (
    <>
      <LineIcon className="size-3.5 shrink-0 text-white/70">{icon}</LineIcon>
      <span dir="ltr" className="min-w-0 truncate">
        {value}
      </span>
    </>
  );

  if (href === undefined) {
    return (
      <p title={title} className={ROW_CLASS}>
        {content}
      </p>
    );
  }
  return (
    <a
      href={href}
      title={title}
      className={`${ROW_CLASS} underline-offset-4 hover:bg-white/10 hover:underline ${DARK_FOCUS_RING_CLASS}`}
    >
      {content}
    </a>
  );
}

interface MemberContactsProps {
  phone: string;
  email: string;
  /** True for hidden (masked) details, which must not be tappable. */
  asText?: boolean;
}

/**
 * The phone and email rows; an empty value has no row.
 *
 * @param props - The phone and email, either of which may be empty, and whether to leave out the links.
 * @returns The rows.
 */
export function MemberContacts({ phone, email, asText = false }: MemberContactsProps): ReactElement {
  return (
    <div className="flex min-w-0 flex-col">
      {phone && (
        <ContactRow href={asText ? undefined : telHref(phone)} icon={PHONE_SHAPE} value={phone} />
      )}
      {email && (
        <ContactRow
          href={asText ? undefined : mailHref(email)}
          title={email}
          icon={MAIL_SHAPE}
          value={email}
        />
      )}
    </div>
  );
}
