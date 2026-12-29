/** What the signed-in person can do about this academy, depending on how they stand with it. */

import { useEffect, useRef, useState } from "react";
import type { ReactElement } from "react";

import type { AcademyAbout } from "../../api/directoryApi";
import type { MemberRole } from "../../api/managerMembersApi";
import { academyHomeUrl } from "../../utils/subdomain";
import { CHIP_CLASS, STATUS_CHIP_CLASSES } from "../members";
import { DARK_FOCUS_RING_CLASS } from "../ui/darkGlass";
import { BOX_CLASS, PRIMARY_BUTTON_CLASS } from "./actionStyles";
import { CLOSING_LINES, InvitationAnswer } from "./InvitationAnswer";
import { JoinRequestBox } from "./JoinRequestBox";

const INVITED_AS: Record<MemberRole, string> = {
  admin: "You're invited to join as an Admin.",
  coach: "You're invited to join as a Coach.",
  player: "You're invited to join as a Player.",
};

/**
 * A request is waiting. Focus comes here when it replaces the form that had it, and only then: the box can
 * be in a window that is not in view, which must not take focus as the page opens.
 */
function RequestedBox({ academyName, takesFocus }: { academyName: string; takesFocus: boolean }): ReactElement {
  const boxRef = useRef<HTMLDivElement>(null);
  const [isReplacingForm] = useState(takesFocus);
  useEffect(() => {
    if (isReplacingForm && document.activeElement === document.body) boxRef.current?.focus({ preventScroll: true });
  }, [isReplacingForm]);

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

/**
 * What became of an invitation, kept once the reloaded page no longer has it. Focus comes here when the
 * block that had it goes; that block already read the line out.
 */
function ClosedInvitation({ line }: { line: string }): ReactElement {
  const boxRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (document.activeElement === document.body) boxRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <p ref={boxRef} tabIndex={-1} className={`${BOX_CLASS} ${DARK_FOCUS_RING_CLASS}`}>
      {line}
    </p>
  );
}

interface AcademyActionBoxProps {
  academy: AcademyAbout;
  /** Fetch the academy again, to learn how the person stands now. */
  onReload: () => void;
  /** Called when the person accepts an invitation here. */
  onJoined: () => void;
}

/**
 * The action box. While there is an open invitation it shows that; afterwards it shows what the person can
 * do now, under the line that closed the invitation, if one did.
 *
 * @param props - The academy, how to reload it, and what to do on joining.
 * @returns The box; for a suspended person only a line saying no request can be sent.
 */
export function AcademyActionBox({ academy, onReload, onJoined }: AcademyActionBoxProps): ReactElement {
  // Kept here so "Requested" shows as soon as the request is stored.
  const [isSent, setIsSent] = useState(false);
  const [closedLine, setClosedLine] = useState<string | null>(null);
  const { status, invitation } = academy.viewer;
  // True once the join form has been on screen: what replaces it may then take focus. It can appear later
  // than the page, after an invitation is declined.
  const [hadForm, setHadForm] = useState(false);
  const showsForm = status === "none" && !isSent;
  if (showsForm && !hadForm) setHadForm(true);

  /** A declined or withdrawn invitation changes what the person can do here. */
  function handleClosed(line: string): void {
    setClosedLine(line);
    onReload();
  }

  if (status === "invited" && invitation) {
    return (
      <div className={BOX_CLASS}>
        <InvitationAnswer
          key={invitation.id}
          invitation={invitation}
          academy={academy}
          prompt={INVITED_AS[invitation.role]}
          onAccepted={onJoined}
          onDeclined={() => handleClosed(CLOSING_LINES.declined)}
          onGone={() => handleClosed(CLOSING_LINES.gone)}
        />
      </div>
    );
  }

  const isRequested = status === "requested" || (status === "none" && isSent);
  // One shape for all of these, so a join form keeps what was typed when the page is fetched again.
  return (
    <>
      {closedLine && <ClosedInvitation line={closedLine} />}
      {status === "member" && <MemberBox academy={academy} />}
      {isRequested && <RequestedBox academyName={academy.name} takesFocus={hadForm} />}
      {status === "suspended" && <p className={BOX_CLASS}>You can&apos;t send a join request to this academy.</p>}
      {showsForm && (
        <JoinRequestBox
          subdomain={academy.subdomain}
          academyName={academy.name}
          onSent={() => setIsSent(true)}
          onRefused={onReload}
        />
      )}
    </>
  );
}
