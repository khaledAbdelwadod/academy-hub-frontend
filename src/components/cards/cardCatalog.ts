/** Which page cards exist, what they are called, where they lead, and who may see them. */

/** The address of the card row (and of Home, which is one of its cards). */
export const HOME_PATH = "/myaccount/home";

const ROLE_MANAGER = "manager";
const ROLE_ADMIN = "admin";

export type PageCardId =
  | "directory"
  | "members"
  | "membership-requests"
  | "newsletters"
  | "teams"
  | "subscriptions"
  | "events"
  | "academy-profile"
  | "users"
  | "academies"
  | "memberships"
  | "fees";

interface PageCardInfo {
  label: string;
  path: string;
}

/** Name and address of every page card. */
export const PAGE_CARDS: Record<PageCardId, PageCardInfo> = {
  directory: { label: "Academies", path: "/academy-directory" },
  members: { label: "Members", path: "/academy-members" },
  "membership-requests": { label: "Membership Requests", path: "/membership-requests" },
  newsletters: { label: "Newsletters", path: "/newsletters" },
  teams: { label: "Teams", path: "/teams" },
  subscriptions: { label: "Subscriptions", path: "/subscriptions" },
  events: { label: "Events", path: "/events" },
  "academy-profile": { label: "Academy Profile", path: "/academy-profile" },
  users: { label: "Users", path: "/users" },
  academies: { label: "Manage academies", path: "/academies" },
  memberships: { label: "Memberships", path: "/memberships" },
  fees: { label: "Fees", path: "/fees" },
};

/**
 * The address of one academy's page in the directory.
 *
 * @param subdomain - The academy's subdomain.
 * @returns The path.
 */
export function academyPagePath(subdomain: string): string {
  return `${PAGE_CARDS.directory.path}/${encodeURIComponent(subdomain)}`;
}

/** Pages reached from inside another page, which have their own title rather than the card's. */
const SUB_PAGE_TITLES: Readonly<Record<string, string>> = {
  "/academy-members/add": "Add member",
  "/teams/new": "Add team",
  "/subscriptions/plans/new": "New plan",
  "/subscriptions/assign": "Assign members",
  "/events/new": "New event",
};

/**
 * Find the own title of a page that no card opens directly.
 *
 * @param pathname - A location path.
 * @returns The title, or null when the page is named after its card.
 */
export function subPageTitleForPath(pathname: string): string | null {
  return SUB_PAGE_TITLES[pathname] ?? null;
}

const MANAGER_CARD_IDS: PageCardId[] = [
  "members",
  "membership-requests",
  "newsletters",
  "teams",
  "subscriptions",
  "events",
  "academy-profile",
];
const ADMIN_CARD_IDS: PageCardId[] = ["newsletters", "teams", "subscriptions", "events"];
const SUPERUSER_CARD_IDS: PageCardId[] = ["users", "academies", "memberships", "fees"];

interface PageCardAccess {
  /** Every active role the user holds at the current academy; empty on www. */
  roles: string[];
  isSuperuser: boolean;
  /** A player blocked by an unpaid platform fee only gets the account and Home cards. */
  isBlocked: boolean;
  /** True on www, where everyone also gets the academies directory. */
  isMainSite: boolean;
}

/**
 * List the page cards a user gets after the account and Home cards, in display order.
 *
 * @param access - The user's roles at the academy, super admin, blocked and main-site flags.
 * @returns The ids of the page cards, in the order they appear in the row.
 */
export function listPageCardIds({ roles, isSuperuser, isBlocked, isMainSite }: PageCardAccess): PageCardId[] {
  if (isBlocked) return [];

  const ids: PageCardId[] = isMainSite ? ["directory"] : [];
  if (roles.includes(ROLE_MANAGER)) {
    ids.push(...MANAGER_CARD_IDS);
  } else if (roles.includes(ROLE_ADMIN)) {
    ids.push(...ADMIN_CARD_IDS);
  } else if (roles.length > 0) {
    ids.push("events");
  }
  if (isSuperuser) ids.push(...SUPERUSER_CARD_IDS);
  return ids;
}

/**
 * Find the page card that opens a given address.
 *
 * @param pathname - A location path such as "/teams", or null when there is none.
 * @returns The matching card id, or null when no page card leads there.
 */
export function pageCardIdForPath(pathname: string | null): PageCardId | null {
  if (!pathname) return null;
  // Safe cast: PAGE_CARDS is typed Record<PageCardId, ...>, so its keys are exactly the PageCardId values.
  const match = (Object.keys(PAGE_CARDS) as PageCardId[]).find((id) => {
    const { path } = PAGE_CARDS[id];
    return pathname === path || pathname.startsWith(`${path}/`);
  });
  return match ?? null;
}
