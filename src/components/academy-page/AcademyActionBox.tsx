/** What the signed-in person can do about this academy, depending on how they stand with it. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import type { AcademyAbout } from "../../api/directoryApi";
import type { MemberRole } from "../../api/managerMembersApi";
import { academyHomeUrl } from "../../utils/subdomain";
import { CHIP_CLASS, STATUS_CHIP_CLASSES } from "../members";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { BOX_CLASS, PRIMARY_BUTTON_CLASS } from "./actionStyles";
import { InvitationAnswer } from "./InvitationAnswer";
import { JoinRequestBox } from "./JoinRequestBox";

const INVITED_AS: Record<MemberRole, string> = {
  admin: "You're invited to join as an Admin.",
  coach: "You're invited to join as a Coach.",
  player: "You're invited to join as a Player.",
};

/** A request is waiting. Focus comes here when it replaces the form that had it. */
function RequestedBox({ academyName }: { academyName: string }): ReactElement {
  const boxRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (document.activeElement === document.body) boxRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div ref={boxRef} tabIndex={-1} role="status" className={`flex flex-col gap-2 ${BOX_CLASS} ${DARK_FOCUS_RING_CLASS}`}>
      <p>
        <span className={`${CHIP_CLASS} ${STATUS_CHIP_CLASSES.requested}`}>Requested</span>
      </p>
      <p className="[overflow-wrap:anywhere]">
        <bdi>{academyName}</bdi> will answer your request.
      </p>
    </div>
  );
}

function MemberBox({ academy }: { academy: AcademyAbout }): ReactElement {
  return (
    <div className={`flex flex-col gap-3 ${BOX_CLASS}`}>
      <p>You&apos;re a member.</p>
      <div className="flex">
        <a href={academyHomeUrl(academy.subdomain)} aria-label={`Open ${academy.name}`} className={PRIMARY_BUTTON_CLASS}>
          Open
        </a>
      </div>
    </div>
  );
}

interface AcademyActionBoxProps {
  academy: AcademyAbout;
  /** Fetch the academy again, to learn how the person stands now. */
  onReload: () => void;
}

/**
 * The action box.
 *
 * @param props - The academy and how to reload it.
 * @returns The box, or null for a suspended person.
 */
export function AcademyActionBox({ academy, onReload }: AcademyActionBoxProps): ReactElement | null {
  // Kept here so "Requested" shows as soon as the request is stored.
  const [isSent, setIsSent] = useState(false);
  const { status, invitation } = academy.viewer;

  if (status === "member") return <MemberBox academy={academy} />;
  if (status === "requested" || (status === "none" && isSent)) {
    return <RequestedBox academyName={academy.name} />;
  }
  if (status === "invited" && invitation) {
    return (
      <div className={BOX_CLASS}>
        <InvitationAnswer invitation={invitation} academy={academy} prompt={INVITED_AS[invitation.role]} />
      </div>
    );
  }
  if (status !== "none") return null;

  return (
    <JoinRequestBox
      subdomain={academy.subdomain}
      academyName={academy.name}
      onSent={() => setIsSent(true)}
      onRefused={onReload}
    />
  );
}
