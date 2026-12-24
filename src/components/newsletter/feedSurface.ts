/** What a newsletter feed sits on, and how the parts that are shared between the surfaces are told apart. */

/** "video": directly on the page's background video (light look). "card": inside the Home card, which is dark glass. */
export type FeedSurface = "video" | "card";

/** The `SmallButton` look for a button of the feed: the usual one on the video, the dark one on the Home card. */
export const SURFACE_BUTTON_VARIANT = { video: "default", card: "dark" } as const;
