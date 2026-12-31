/** What a team page or form shows instead of the team: loading, not found or an error. */

import type { ReactElement } from "react";

import type { TeamState } from "../../hooks/useTeam";
import { DARK_ERROR_CLASS, DARK_GLASS_CLASS } from "../ui/darkGlass";
import { SmallButton } from "../ui/SmallButton";

/** Empty glass cards while the team loads. */
function TeamPlaceholders(): ReactElement {
  return (
    <>
      <p role="status" className="sr-only">
        Loading team…
      </p>
      <div aria-hidden="true" className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className={`h-40 rounded-[22px] motion-safe:animate-pulse xl:h-48 ${DARK_GLASS_CLASS}`}
          />
        ))}
      </div>
    </>
  );
}

interface TeamStatusProps {
  state: Exclude<TeamState, { status: "ready" }>;
  onRetry: () => void;
}

/**
 * The state of a team that is not there to show.
 *
 * @param props - The state and how to try again after an error.
 * @returns The placeholders or the message.
 */
export function TeamStatus({ state, onRetry }: TeamStatusProps): ReactElement {
  if (state.status === "loading") return <TeamPlaceholders />;
  if (state.status === "not-found") {
    return (
      <p
        role="alert"
        className={`rounded-[22px] px-4 py-8 text-center text-white ${DARK_GLASS_CLASS}`}
      >
        Team not found
      </p>
    );
  }
  return (
    <div role="alert" className={`flex flex-col items-center gap-3 ${DARK_ERROR_CLASS}`}>
      <p>{state.message}</p>
      <SmallButton variant="dark" onClick={onRetry}>
        Try again
      </SmallButton>
    </div>
  );
}
