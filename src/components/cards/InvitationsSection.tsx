/** The "Invitations" part of the www Home card: one panel per academy that has invited the person. */

import { useState } from "react";
import type { ReactElement } from "react";
import { Link } from "react-router-dom";

import { buildMyInvitationsPath, listMyInvitations } from "../../api/invitationApi";
import type { MyInvitation } from "../../api/invitationApi";
import { usePagedList } from "../../hooks/usePagedList";
import type { PagedListSource } from "../../hooks/usePagedList";
import { InvitationAnswer } from "../academy-page";
import { AcademyLogo } from "../directory";
import { LoadMore } from "../members";
import { SmallButton } from "../ui/SmallButton";
import { DARK_ERROR_CLASS, DARK_FOCUS_RING_CLASS, DARK_PANEL_CLASS } from "../ui/darkGlass";
import { academyPagePath } from "./cardCatalog";

const INVITATION_SOURCE: PagedListSource<MyInvitation> = {
  noun: "invitations",
  buildUrl: (_subdomain, { limit }) => buildMyInvitationsPath(limit),
  fetchPage: listMyInvitations,
  fetchNextPage: listMyInvitations,
};

const HEADING_CLASS = "text-base font-bold";

/** One invitation: the academy, then the answer. A declined one leaves only the line saying so. */
function InvitationPanel({
  invitation,
  onAccepted,
}: {
  invitation: MyInvitation;
  onAccepted: () => void;
}): ReactElement {
  const [isDeclined, setIsDeclined] = useState(false);
  return (
    <li className={`flex flex-col gap-3 ${DARK_PANEL_CLASS}`}>
      {!isDeclined && (
        <div className="flex items-center gap-3">
          <AcademyLogo name={invitation.academy_name} logo={invitation.academy_logo} />
          <h3 className="min-w-0 font-bold [overflow-wrap:anywhere]">
            <Link
              to={academyPagePath(invitation.academy_subdomain)}
              className={`rounded underline underline-offset-4 ${DARK_FOCUS_RING_CLASS}`}
            >
              <bdi>{invitation.academy_name}</bdi>
            </Link>
          </h3>
        </div>
      )}
      <InvitationAnswer
        invitation={invitation}
        academy={{ name: invitation.academy_name, subdomain: invitation.academy_subdomain }}
        onAccepted={onAccepted}
        onDeclined={() => setIsDeclined(true)}
      />
    </li>
  );
}

/**
 * The person's invitations. With none there is nothing at all, not even a heading. Below them is the
 * "Your academies" heading, which keeps the academies that follow apart from the invitations.
 *
 * @param props - Called after an invitation is accepted, so the academies can be loaded again.
 * @returns The section, a placeholder or an error; null when there are no invitations.
 */
export function InvitationsSection({ onAccepted }: { onAccepted: () => void }): ReactElement | null {
  // The list is the signed-in person's own: it has no academy and no search.
  const { state, loadMore, retry } = usePagedList(INVITATION_SOURCE, "", "");

  if (state.status === "loading") {
    return (
      <div role="status" className="h-14 shrink-0 rounded-2xl bg-white/7 motion-safe:animate-pulse">
        <span className="sr-only">Loading invitations…</span>
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
        <p>Could not load your invitations.</p>
        <SmallButton variant="dark" onClick={retry}>
          Try again
        </SmallButton>
      </div>
    );
  }

  if (state.items.length === 0) return null;

  return (
    <>
      <h2 className={HEADING_CLASS}>Invitations</h2>
      <ul role="list" className="flex flex-col gap-4">
        {state.items.map((invitation) => (
          <InvitationPanel key={invitation.id} invitation={invitation} onAccepted={onAccepted} />
        ))}
      </ul>
      {state.next && (
        <LoadMore noun="invitations" hasFailed={state.more === "error"} onLoadMore={loadMore} />
      )}
      <h2 className={HEADING_CLASS}>Your academies</h2>
    </>
  );
}
