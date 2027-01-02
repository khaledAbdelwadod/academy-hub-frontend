/** What the Academy info window shows: the video, then description, address, map, branches, phone and email. */

import type { ReactElement } from "react";

import type { AcademyAbout, AcademyBranch } from "../../api/directoryApi";
import { MemberContacts } from "../members";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { AcademyVideo } from "./AcademyVideo";
import { BOX_CLASS } from "./actionStyles";

/** The address if it is a web address, otherwise "" so that no link is made of it. */
function webAddress(url: string): string {
  // A pattern, not `URL.canParse`: browsers the build still targets don't have it.
  return /^https?:\/\//i.test(url) ? url : "";
}

/** A link to a map, opening in a new tab; nothing without a usable address. */
function MapLink({ url, label, text }: { url: string; label: string; text: string }): ReactElement | null {
  const href = webAddress(url);
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className={`inline-flex min-h-11 items-center self-start rounded-lg px-1 underline underline-offset-4 ${DARK_FOCUS_RING_CLASS}`}
    >
      {text}
    </a>
  );
}

function Branches({ branches }: { branches: AcademyBranch[] }): ReactElement {
  return (
    <div className="flex flex-col gap-2">
      <h3 className="font-bold">Branches</h3>
      <ul role="list" className="flex flex-col gap-2">
        {branches.map((branch) => (
          <li key={branch.id} className="flex flex-col">
            <bdi className="font-semibold">{branch.name}</bdi>
            {branch.address && <bdi className="user-text whitespace-pre-line text-white/70">{branch.address}</bdi>}
            <MapLink url={branch.google_maps_url} label={`Map of ${branch.name}`} text="Map" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** The written details, in one box. Empty items are left out. */
function Details({ academy }: { academy: AcademyAbout }): ReactElement {
  const { description, address, google_maps_url: mapUrl, contact_phone: phone, contact_email: email } = academy;

  return (
    <section aria-label="Information" className={`flex flex-col gap-3 [overflow-wrap:anywhere] ${BOX_CLASS}`}>
      {description && (
        <p dir="auto" className="user-text whitespace-pre-line">
          {description}
        </p>
      )}
      {(address || webAddress(mapUrl)) && (
        <div className="flex flex-col">
          {address && <bdi className="user-text whitespace-pre-line">{address}</bdi>}
          <MapLink url={mapUrl} label={`Map of ${academy.name}`} text="Open map" />
        </div>
      )}
      {academy.branches.length > 0 && <Branches branches={academy.branches} />}
      {(phone || email) && <MemberContacts phone={phone} email={email} />}
    </section>
  );
}

/**
 * The window's content: the video at the top, then the details.
 *
 * @param props - The academy.
 * @returns The video and the details, or a line saying there is nothing when neither is filled in.
 */
export function AcademyInfoWindow({ academy }: { academy: AcademyAbout }): ReactElement {
  const { description, address, google_maps_url: mapUrl, contact_phone: phone, contact_email: email } = academy;
  const hasDetails =
    [description, address, webAddress(mapUrl), phone, email].some(Boolean) || academy.branches.length > 0;
  const video = academy.login_background_video;

  return (
    <>
      {video && <AcademyVideo src={video} />}
      {hasDetails && <Details academy={academy} />}
      {!video && !hasDetails && <p className={`text-center ${BOX_CLASS}`}>No information yet</p>}
    </>
  );
}
