/** How reactions look and are counted: their emoji and names, the order of the counts, and the look of the line's buttons. */

import type { ReactionType } from "../../api/newsletterApi";
import { REACTION_TYPES } from "../../api/newsletterApi";

export const REACTION_EMOJI: Record<ReactionType, string> = {
  like: "👍",
  love: "❤️",
  laugh: "😂",
  wow: "😮",
  sad: "😢",
  angry: "😠",
};

/** The name of each reaction, used as the accessible name of its button. */
export const REACTION_NAME: Record<ReactionType, string> = {
  like: "Like",
  love: "Love",
  laugh: "Laugh",
  wow: "Wow",
  sad: "Sad",
  angry: "Angry",
};

/** What the React button shows while the member has not reacted. */
export const NO_REACTION_EMOJI = "👍";

/** How many of the most used reactions the summary draws as small icons. */
export const SUMMARY_ICON_COUNT = 3;

/**
 * Look shared by the buttons of the line under a post: 32 px high and at least 32 px wide, the smallest
 * tap target kept on a phone. `shrink-0` stops the line squeezing a button below that size.
 */
export const LINE_BUTTON_CLASS =
  "flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full border font-bold transition-colors " +
  "focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-pine";

/** A button that is switched on: the member's own reaction. */
export const LINE_BUTTON_ON_CLASS = "border-mint bg-mint text-white";

/** A button that is not switched on. */
export const LINE_BUTTON_OFF_CLASS =
  "border-mint/40 bg-white text-black/60 hover:border-mint hover:bg-mint/15 hover:text-black";

/** One reaction and how many members chose it. */
export interface ReactionCount {
  type: ReactionType;
  count: number;
}

/**
 * The reactions somebody chose, most chosen first. Reactions with the same count keep the order of
 * `REACTION_TYPES`, so the list never reshuffles for no reason.
 *
 * @param counts - The post's count for each reaction.
 * @returns Only the reactions with at least one member, highest count first.
 */
export function listReactionCounts(counts: Record<ReactionType, number>): ReactionCount[] {
  return REACTION_TYPES.map((type) => ({ type, count: counts[type] }))
    .filter((reaction) => reaction.count > 0)
    .sort((first, second) => second.count - first.count);
}
