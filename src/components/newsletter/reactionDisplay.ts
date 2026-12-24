/** How reactions look and are counted: their emoji and names, the order of the counts, and the look of the line's buttons. */

import type { ReactionType } from "../../api/newsletterApi";
import { REACTION_TYPES } from "../../api/newsletterApi";
import type { FeedSurface } from "./feedSurface";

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
 * tap target kept on a phone. `shrink-0` stops the line squeezing a button below that size. The colour of
 * its keyboard focus ring comes from the surface (`LINE_TONE`).
 */
export const LINE_BUTTON_CLASS =
  "flex h-8 min-w-8 shrink-0 items-center justify-center rounded-full border font-bold transition-colors " +
  "focus-visible:outline-3 focus-visible:outline-offset-2";

/** A button that is switched on: the member's own reaction. `mint` is the accent, on every surface. */
export const LINE_BUTTON_ON_CLASS = "border-mint bg-mint text-white";

/** The colours of the reactions line (the buttons, the floating bar and panel) for one surface. */
export interface LineTone {
  /** The line above the buttons. */
  divider: string;
  /** The colour of the keyboard focus ring. */
  focus: string;
  /** A round button that is not switched on (React, comments). */
  buttonOff: string;
  /** A small quiet button: the summary, the panel's close button. */
  quietButton: string;
  /** The fill and border of the floating bar of reactions and of the counts panel. */
  floating: string;
  /** One reaction in the bar that is not the member's own. */
  optionIdle: string;
  /** The small round icon of a reaction in the summary. */
  summaryIcon: string;
  /** The panel's heading. */
  panelTitle: string;
  /** A row of the counts panel. */
  panelRow: string;
}

/**
 * The colours for each surface: "video" is the light look (a page, and the full-screen viewer, whose panel is
 * white); "card" is the dark glass of the Home card (decision 0024), with white text, a white focus ring and
 * `mint` only on the member's own reaction and on hover.
 */
export const LINE_TONE: Record<FeedSurface, LineTone> = {
  video: {
    divider: "border-mint",
    focus: "focus-visible:outline-pine",
    buttonOff: "border-mint/40 bg-white text-black/60 hover:border-mint hover:bg-mint/15 hover:text-black",
    quietButton: "text-black/60 hover:bg-mint/15 hover:text-black",
    floating: "border-mint bg-white",
    optionIdle: "border-transparent hover:bg-mint/15",
    summaryIcon: "border-mint/30 bg-white",
    panelTitle: "text-black",
    panelRow: "text-black/80",
  },
  card: {
    divider: "border-white/10",
    focus: "focus-visible:outline-white",
    buttonOff: "border-white/20 bg-white/5 text-white/70 hover:border-mint hover:bg-white/10 hover:text-white",
    quietButton: "text-white/70 hover:bg-white/10 hover:text-white",
    floating: "border-white/15 bg-neutral-900",
    optionIdle: "border-transparent hover:bg-white/10",
    summaryIcon: "border-white/20 bg-neutral-700",
    panelTitle: "text-white",
    panelRow: "text-white",
  },
};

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
