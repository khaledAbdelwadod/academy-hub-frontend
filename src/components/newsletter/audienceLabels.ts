/** The wording of the three audiences of a post. */

import type { PostAudience } from "../../api/newsletterApi";

export const AUDIENCE_LABEL: Record<PostAudience, string> = {
  members: "Members",
  visitors: "Visitors",
  everyone: "Everyone",
};

export const AUDIENCE_HINT: Record<PostAudience, string> = {
  members: "Only this academy's members",
  visitors: "People who are not members yet",
  everyone: "Members and visitors",
};
