/** The member's reaction to the post from inside the viewer, with its own error message. */

import { useState } from "react";

import type { Post, ReactionType } from "../../../api/newsletterApi";
import { toErrorMessage } from "../../../utils/errorMessage";
import { logger } from "../../../utils/logger";
import { applyReaction } from "../postReaction";

interface UseViewerReactionOptions {
  subdomain: string;
  /** The post as the feed has it now. */
  post: Post;
  /** Called with the post after the reaction, so the feed behind the viewer shows it too. */
  onChanged: (updated: Post) => void;
}

/** What the viewer's reactions line needs. */
interface ViewerReaction {
  /** Why the last reaction failed, or null. */
  error: string | null;
  /** Pick a reaction; picking the member's own reaction takes it back. */
  react: (type: ReactionType) => void;
}

/**
 * React to the post from the viewer. The feed shows its own error under the post, which is hidden behind
 * the viewer, so the viewer keeps the message of its own.
 *
 * @param options - The academy, the post and what to call with the updated post.
 * @returns The reaction action and the last error.
 */
export function useViewerReaction({
  subdomain,
  post,
  onChanged,
}: UseViewerReactionOptions): ViewerReaction {
  const [error, setError] = useState<string | null>(null);

  function react(type: ReactionType): void {
    setError(null);
    applyReaction(subdomain, post, type)
      .then(onChanged)
      .catch((failure: unknown) => {
        logger.error("Could not react to a post", {
          postId: post.id,
          error: toErrorMessage(failure, "unknown"),
        });
        setError(toErrorMessage(failure, "Could not react to that post."));
      });
  }

  return { error, react };
}
