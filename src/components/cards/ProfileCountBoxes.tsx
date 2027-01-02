/** The two numbers on the Academy Profile window: locations and join questions. */

import type { ReactElement } from "react";

import { useProfileCounts } from "../../hooks/useProfileCounts";
import { CountBox } from "./CountBox";

/**
 * The window's main content: two large boxes, side by side when the card is wide enough for them and
 * stacked otherwise.
 *
 * @param props - The academy's subdomain.
 * @returns The boxes.
 */
export function ProfileCountBoxes({ subdomain }: { subdomain: string }): ReactElement {
  const { locations, questions } = useProfileCounts(subdomain);

  return (
    <span className="@container my-auto block w-full max-w-4xl shrink-0 py-3">
      <span className="grid grid-cols-1 gap-3 @min-[28rem]:grid-cols-2 @min-[44rem]:gap-5">
        <CountBox count={locations} label={locations === 1 ? "Location" : "Locations"} />
        <CountBox count={questions} label={questions === 1 ? "Join question" : "Join questions"} />
      </span>
    </span>
  );
}
