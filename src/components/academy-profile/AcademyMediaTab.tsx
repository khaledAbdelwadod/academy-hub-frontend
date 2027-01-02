/** The Academy Profile "Media" tab: upload or replace the logo, legal document, and login-page video. */

import type { ReactElement } from "react";

import type { ManagerAcademyProfile } from "../../api/managerAcademyApi";
import {
  uploadMyAcademyLegalDocument,
  uploadMyAcademyLoginVideo,
  uploadMyAcademyLogo,
} from "../../api/managerAcademyApi";
import { CARD_GRID_CLASS } from "../ui/darkStyles";
import { MediaFileCard } from "./MediaFileCard";

interface AcademyMediaTabProps {
  subdomain: string;
  profile: ManagerAcademyProfile;
  /** Called with the academy's new details after any upload succeeds. */
  onProfileChange: (profile: ManagerAcademyProfile) => void;
}

/**
 * One card for each of the three files.
 *
 * @param props - The academy's subdomain and profile, and what takes the new details.
 * @returns The tab's content.
 */
export function AcademyMediaTab({ subdomain, profile, onProfileChange }: AcademyMediaTabProps): ReactElement {
  return (
    <ul role="list" aria-label="Academy files" className={CARD_GRID_CLASS}>
      <MediaFileCard
        label="Logo"
        currentUrl={profile.logo}
        accept="image/*"
        onUpload={(file) => uploadMyAcademyLogo(subdomain, file).then(onProfileChange)}
      />
      <MediaFileCard
        label="Legal document"
        currentUrl={profile.legal_document}
        accept="application/pdf,image/*"
        onUpload={(file) => uploadMyAcademyLegalDocument(subdomain, file).then(onProfileChange)}
      />
      <MediaFileCard
        label="Login page background video"
        currentUrl={profile.login_background_video}
        accept="video/mp4,video/webm,video/quicktime"
        onUpload={(file) => uploadMyAcademyLoginVideo(subdomain, file).then(onProfileChange)}
      />
    </ul>
  );
}
