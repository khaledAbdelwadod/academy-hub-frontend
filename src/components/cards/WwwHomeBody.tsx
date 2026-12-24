/** The Home card's body on www: the list of academies the user belongs to. */

import type { ReactElement } from "react";

import { useMyAcademies } from "../../hooks/useMyAcademies";
import { AcademyTile } from "./AcademyTile";
import { CARD_TEXT_CLASS } from "./cardStyles";
import { HomeScrollRegion } from "./HomeScrollRegion";

/** A message that sits in the middle of the scrolling region, directly on the card. */
function CenteredMessage({
  role,
  children,
}: {
  role?: "status" | "alert";
  children: string;
}): ReactElement {
  return (
    <p role={role} className={`my-auto py-4 text-center text-[15px] ${CARD_TEXT_CLASS}`}>
      {children}
    </p>
  );
}

/**
 * The scrolling list of the user's academies under its "Your academies" heading, with its loading, error
 * and empty states.
 *
 * @returns The list region.
 */
export function WwwHomeBody(): ReactElement {
  const state = useMyAcademies();

  return (
    <HomeScrollRegion label="Your academies">
      <h2 className={`shrink-0 text-base ${CARD_TEXT_CLASS}`}>Your academies</h2>
      {state.status === "loading" && <CenteredMessage role="status">Loading…</CenteredMessage>}
      {state.status === "error" && (
        <CenteredMessage role="alert">Could not load your academies.</CenteredMessage>
      )}
      {state.status === "ready" && state.academies.length === 0 && (
        <CenteredMessage>You haven&apos;t joined an academy yet.</CenteredMessage>
      )}
      {state.status === "ready" &&
        state.academies.map((academy) => <AcademyTile key={academy.subdomain} academy={academy} />)}
    </HomeScrollRegion>
  );
}
