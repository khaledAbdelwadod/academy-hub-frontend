/** The Home card's body on www: the person's invitations, then the academies they belong to. */

import type { ReactElement } from "react";

import { useMyAcademies } from "../../hooks/useMyAcademies";
import { DARK_ERROR_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { AcademyTile } from "./AcademyTile";
import { CardScrollRegion } from "./CardScrollRegion";
import { InvitationsSection } from "./InvitationsSection";

/** How many tiles are on the first screen and load their logo at once. */
const EAGER_TILE_COUNT = 2;

/** A message that sits in the middle of the scrolling region: grey text, or a coral panel for an alert. */
function CenteredMessage({
  role,
  children,
}: {
  role?: "status" | "alert";
  children: string;
}): ReactElement {
  const toneClass = role === "alert" ? DARK_ERROR_CLASS : `py-4 text-center ${DARK_MUTED_TEXT_CLASS}`;
  return (
    <p role={role} className={`my-auto text-[15px] ${toneClass}`}>
      {children}
    </p>
  );
}

/**
 * The scrolling list: invitations first, then the user's academies with their loading, error and empty
 * states. The visible "Your academies" title is in the row's top bar; the invitations section repeats it
 * only when it has something to set the academies apart from.
 *
 * @returns The list region.
 */
export function WwwHomeBody(): ReactElement {
  const { state, reload } = useMyAcademies();

  return (
    <CardScrollRegion label="Your academies">
      <InvitationsSection onAccepted={reload} />
      {state.status === "loading" && <CenteredMessage role="status">Loading…</CenteredMessage>}
      {state.status === "error" && (
        <CenteredMessage role="alert">Could not load your academies.</CenteredMessage>
      )}
      {state.status === "ready" && state.academies.length === 0 && (
        <CenteredMessage>You haven&apos;t joined an academy yet.</CenteredMessage>
      )}
      {state.status === "ready" &&
        state.academies.map((academy, index) => (
          <AcademyTile key={academy.subdomain} academy={academy} isEager={index < EAGER_TILE_COUNT} />
        ))}
    </CardScrollRegion>
  );
}
