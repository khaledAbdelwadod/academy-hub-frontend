/** A member's phone and email on their card: one row each, with a line icon, as `tel:` and `mailto:` links. */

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

interface ContactRowProps {
  href: string;
  /** The full value, shown on hover when the row cuts it off. */
  title?: string;
  icon: ReactNode;
  value: string;
}

/**
 * One contact link on one line. Only the value is forced left to right, so the icon and the row still start
 * on the right in Arabic.
 */
function ContactRow({ href, title, icon, value }: ContactRowProps): ReactElement {
  return (
    <a
      href={href}
      title={title}
      className={`flex min-h-9 min-w-0 items-center gap-1.5 rounded-lg px-1 text-[13px] underline-offset-4 sm:text-sm hover:bg-white/10 hover:underline ${DARK_FOCUS_RING_CLASS}`}
    >
      <LineIcon className="size-3.5 shrink-0 text-white/70">{icon}</LineIcon>
      <span dir="ltr" className="min-w-0 truncate">
        {value}
      </span>
    </a>
  );
}

/**
 * The phone (when there is one) and email rows.
 *
 * @param props - The member's phone, which may be empty, and email.
 * @returns The rows.
 */
export function MemberContacts({ phone, email }: { phone: string; email: string }): ReactElement {
  return (
    <div className="flex min-w-0 flex-col">
      {phone && <ContactRow href={telHref(phone)} icon={PHONE_SHAPE} value={phone} />}
      <ContactRow href={mailHref(email)} title={email} icon={MAIL_SHAPE} value={email} />
    </div>
  );
}
