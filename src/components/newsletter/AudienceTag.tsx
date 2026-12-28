/** The small tag on a post that tells a manager or admin who can see it. */

import type { ReactElement } from "react";

import type { PostAudience } from "../../api/newsletterApi";
import { AUDIENCE_LABEL } from "./audienceLabels";

/**
 * The tag. It draws nothing for a value the app does not know (an answer without `audience`, for example).
 *
 * @param props - The post's audience.
 * @returns The tag, or null.
 */
export function AudienceTag({ audience }: { audience: PostAudience }): ReactElement | null {
  const label = AUDIENCE_LABEL[audience];
  if (!label) return null;

  return (
    <span className="rounded-full border border-white/20 bg-white/10 px-2 py-px text-[11px] font-semibold text-white">
      <span className="sr-only">Visible to: </span>
      {label}
    </span>
  );
}
