/**
 * The line under a post (decision 0017): the React button, the summary of the reactions, and the comments
 * button, all on one line, like Facebook's.
 */

import { useId, useRef } from "react";
import type { ReactElement } from "react";

import type { Post, ReactionType } from "../../api/newsletterApi";
import { CommentsButton } from "./CommentsButton";
import type { FeedSurface } from "./feedSurface";
import { ReactionPicker } from "./ReactionPicker";
import { ReactionCountsPanel, ReactionSummaryButton } from "./ReactionSummary";
import {
  LINE_BUTTON_CLASS,
  LINE_BUTTON_ON_CLASS,
  LINE_TONE,
  NO_REACTION_EMOJI,
  REACTION_EMOJI,
  REACTION_NAME,
  listReactionCounts,
} from "./reactionDisplay";
import { useReactionLayers } from "./useReactionLayers";

interface PostReactionBarProps {
  post: Post;
  /** What the line sits on: "video" (the viewer's light panel, the default) or "card" (a feed's dark glass). */
  surface?: FeedSurface;
  /** Called with the reaction that was picked; picking the member's own reaction takes it back. */
  onReact: (type: ReactionType) => void;
  /** Called when the comments button is pressed, with the button itself (to give focus back to it later). */
  onOpenComments: (opener: HTMLButtonElement) => void;
}

/**
 * The line under a post. In order from the start (the right in Arabic): the React button, which opens a
 * bar of the six reactions floating over the post; the summary of the reactions (hidden when there are
 * none), which opens a panel with each count; and the comments button at the end. Everything fits on one
 * line, even on a 360 px phone, so the line never scrolls sideways.
 *
 * @param props - The post, what the line sits on, and the two handlers.
 * @returns The line.
 */
export function PostReactionBar({
  post,
  surface = "video",
  onReact,
  onOpenComments,
}: PostReactionBarProps): ReactElement {
  const reactButtonRef = useRef<HTMLButtonElement>(null);
  const summaryButtonRef = useRef<HTMLButtonElement>(null);
  const layers = useReactionLayers({ reactButtonRef, summaryButtonRef });
  const pickerId = useId();
  const summaryId = useId();
  const reactions = listReactionCounts(post.reaction_counts);
  const total = reactions.reduce((sum, reaction) => sum + reaction.count, 0);
  const myReaction = post.my_reaction;
  const tone = LINE_TONE[surface];

  function handlePick(type: ReactionType): void {
    onReact(type);
    layers.closeAndRefocus();
  }

  function handleOpenComments(opener: HTMLButtonElement): void {
    layers.close();
    onOpenComments(opener);
  }

  return (
    <div className={`mt-4 border-t pt-3 ${tone.divider}`}>
      <div className="relative flex items-center gap-2">
        <button
          ref={reactButtonRef}
          type="button"
          aria-label={myReaction ? `Your reaction: ${REACTION_NAME[myReaction]}` : "React"}
          aria-expanded={layers.openLayer === "picker"}
          aria-controls={layers.openLayer === "picker" ? pickerId : undefined}
          title={myReaction ? REACTION_NAME[myReaction] : "React"}
          onClick={() => layers.toggle("picker")}
          className={`${LINE_BUTTON_CLASS} ${tone.focus} text-base ${myReaction ? LINE_BUTTON_ON_CLASS : tone.buttonOff}`}
        >
          <span aria-hidden="true">{myReaction ? REACTION_EMOJI[myReaction] : NO_REACTION_EMOJI}</span>
        </button>
        {layers.openLayer === "picker" && (
          <ReactionPicker
            id={pickerId}
            current={myReaction}
            surface={surface}
            triggerRef={reactButtonRef}
            onPick={handlePick}
            onDismiss={layers.dismiss}
          />
        )}

        {total > 0 && (
          <ReactionSummaryButton
            ref={summaryButtonRef}
            reactions={reactions}
            surface={surface}
            total={total}
            isOpen={layers.openLayer === "summary"}
            panelId={summaryId}
            onToggle={() => layers.toggle("summary")}
          />
        )}
        {layers.openLayer === "summary" && total > 0 && (
          <ReactionCountsPanel
            id={summaryId}
            reactions={reactions}
            surface={surface}
            triggerRef={summaryButtonRef}
            onDismiss={layers.dismiss}
            onClose={layers.closeAndRefocus}
          />
        )}

        <CommentsButton count={post.comment_count} surface={surface} onOpen={handleOpenComments} />
      </div>
    </div>
  );
}
