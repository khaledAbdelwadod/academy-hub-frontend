/** A post's reaction and comment counts as plain text, for readers who cannot react or comment. */

import type { ReactElement } from "react";

import type { Post } from "../../api/newsletterApi";
import { REACTION_EMOJI, SUMMARY_ICON_COUNT, listReactionCounts } from "./reactionDisplay";

interface PostCountsProps {
  post: Pick<Post, "reaction_counts" | "comment_count">;
  /** Colour and border classes, which depend on what the line sits on. */
  className: string;
}

/**
 * The line: the most used reactions with the total, then the number of comments.
 *
 * @param props - The post's counts and the line's colours.
 * @returns The line.
 */
export function PostCounts({ post, className }: PostCountsProps): ReactElement {
  const reactions = listReactionCounts(post.reaction_counts);
  const total = reactions.reduce((sum, reaction) => sum + reaction.count, 0);
  const comments = post.comment_count;

  return (
    <p className={`mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs ${className}`}>
      <span>
        <span aria-hidden="true">
          {reactions.slice(0, SUMMARY_ICON_COUNT).map(({ type }) => REACTION_EMOJI[type])}{" "}
        </span>
        {total} {total === 1 ? "reaction" : "reactions"}
      </span>
      <span>
        {comments} {comments === 1 ? "comment" : "comments"}
      </span>
    </p>
  );
}
