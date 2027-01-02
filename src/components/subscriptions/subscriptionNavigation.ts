/** The addresses of the Subscriptions pages, and what they hand to each other. */

import type { Subscription } from "../../api/subscriptionApi";
import { PAGE_CARDS } from "../cards/cardCatalog";

export const SUBSCRIPTIONS_PATH = PAGE_CARDS.subscriptions.path;
export const NEW_PLAN_PATH = `${SUBSCRIPTIONS_PATH}/plans/new`;
export const ASSIGN_PATH = `${SUBSCRIPTIONS_PATH}/assign`;

export function editPlanPath(planId: number): string {
  return `${SUBSCRIPTIONS_PATH}/plans/${planId}/edit`;
}

export function paymentsPagePath(subscriptionId: number): string {
  return `${SUBSCRIPTIONS_PATH}/${subscriptionId}/payments`;
}

/**
 * An id from the address.
 *
 * @param value - The raw route parameter.
 * @returns The id, or null when it is not digits only.
 */
export function parseId(value: string | undefined): number | null {
  return value && /^\d{1,15}$/.test(value) ? Number(value) : null;
}

export type SubscriptionsTab = "subscribers" | "plans";

/** Where the list was when one of its pages was opened, so that Back returns there. */
export interface ListView {
  tab: SubscriptionsTab | null;
  term: string;
  plan: string;
  status: string;
}

const EMPTY_VIEW: ListView = { tab: null, term: "", plan: "", status: "" };

function asText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

/**
 * Read the list's remembered view from the history entry.
 *
 * @param state - The raw `location.state`, which the router types loosely.
 * @returns The view, or the list's starting view when there is none.
 */
export function readListView(state: unknown): ListView {
  if (typeof state !== "object" || state === null || !("view" in state)) return EMPTY_VIEW;
  const view = state.view;
  if (typeof view !== "object" || view === null) return EMPTY_VIEW;
  // Safe: `view` is a non-null object here, and every field read from it is checked below.
  const { tab, term, plan, status } = view as Record<string, unknown>;
  return {
    tab: tab === "subscribers" || tab === "plans" ? tab : null,
    term: asText(term),
    plan: asText(plan),
    status: asText(status),
  };
}

/** Set on a page opened from the list: one step back in history is the list. */
export const FROM_LIST_STATE = { fromList: true } as const;

export function cameFromList(state: unknown): boolean {
  return typeof state === "object" && state !== null && "fromList" in state && state.fromList === true;
}

/*
 * Kept in memory only, on purpose: there is no request for a single subscription, so the Payments page can
 * only show one the list has just handed it, and after a reload it goes back to the list.
 */
const openedSubscriptions = new Map<string, Subscription>();
let pendingNotice: string | null = null;

/** Keep a subscription for its Payments page. The key includes the user, so another sign-in never sees it. */
export function rememberSubscription(userId: number, subscription: Subscription): void {
  openedSubscriptions.set(`${userId}:${subscription.id}`, subscription);
}

export function recallSubscription(userId: number, subscriptionId: number): Subscription | null {
  return openedSubscriptions.get(`${userId}:${subscriptionId}`) ?? null;
}

/** Leave a line for the list to show when it is next on screen; null clears it. */
export function setListNotice(notice: string | null): void {
  pendingNotice = notice;
}

export function getListNotice(): string | null {
  return pendingNotice;
}
