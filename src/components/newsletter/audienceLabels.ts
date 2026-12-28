/** The wording of the three audiences of a post. */

import type { PostAudience } from "../../api/newsletterApi";

export const AUDIENCE_LABEL: Record<PostAudience, string> = {
  members: "Members",
  visitors: "Public",
  everyone: "Members + Public",
};
