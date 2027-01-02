/** Reacting to a post: sending the member's choice, and what it does to the post's reaction counts. */

import type { Post, ReactionType } from "../../api/newsletterApi";
import { removeReaction, setReaction } from "../../api/newsletterFeedbackApi";

/**
 * Send the member's reaction to the server, then work out the post as it is afterwards. Picking the
 * reaction the member already has takes it back; picking another one replaces it.
 *
 * @param subdomain - The academy's subdomain.
 * @param post - The post as it is now.
 * @param type - The reaction the member picked.
 * @returns The post with the member's new reaction and the updated counts.
 * @throws {NewsletterError} If the request fails.
 */
export async function applyReaction(
  subdomain: string,
  post: Post,
  type: ReactionType,
): Promise<Post> {
  const next = post.my_reaction === type ? null : type;
  if (next) {
    await setReaction(subdomain, post.id, next);
  } else {
    await removeReaction(subdomain, post.id);
  }

  const counts = { ...post.reaction_counts };
  if (post.my_reaction) counts[post.my_reaction] -= 1;
  if (next) counts[next] += 1;
  return { ...post, my_reaction: next, reaction_counts: counts };
}
