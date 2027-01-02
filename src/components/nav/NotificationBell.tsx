/** The top bar's bell: an unread badge and a dropdown of the member's latest notifications. */

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactElement } from "react";

import type { AppNotification, NotificationKind, NotificationList } from "../../api/notificationApi";
import { listNotifications, markAllNotificationsRead, markNotificationRead } from "../../api/notificationApi";
import { formatDateTime } from "../../utils/calendarDates";
import { logger } from "../../utils/logger";
import { DARK_FOCUS_RING_CLASS, DARK_GLASS_CLASS, DARK_MUTED_TEXT_CLASS } from "../ui/darkGlass";
import { ROUND_ICON_BUTTON_DARK_CLASS } from "../ui/roundIconButton";

const POLL_INTERVAL_MS = 60_000;
/** Largest unread count shown as a number; anything above reads "9+". */
const MAX_BADGE_COUNT = 9;

const KIND_TEXT: Record<NotificationKind, string> = {
  event_invited: "invited you to",
  event_updated: "changed the time of",
  event_cancelled: "cancelled",
};

interface NotificationBellProps {
  subdomain: string;
  /** Called when a notification about a still-existing event is clicked. */
  onOpenNotification: (notification: AppNotification) => void;
}

function BellIcon(): ReactElement {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M10.3 20a1.94 1.94 0 0 0 3.4 0" />
    </svg>
  );
}

function NotificationRow({
  notification,
  onClick,
}: {
  notification: AppNotification;
  onClick: () => void;
}): ReactElement {
  const actor = `${notification.actor_first_name} ${notification.actor_last_name}`.trim() || "Someone";

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-14 w-full items-start gap-3 border-b border-white/10 px-4 py-3 text-start transition-colors last:border-b-0 hover:bg-white/10 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-white"
    >
      <span className={`mt-1.5 size-2 shrink-0 rounded-full ${notification.is_read ? "bg-transparent" : "bg-mint"}`} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className={`text-sm [overflow-wrap:anywhere] ${notification.is_read ? "" : "font-semibold"}`}>
          <bdi>{actor}</bdi> {KIND_TEXT[notification.kind]} “<bdi>{notification.event_title}</bdi>”
        </span>
        <span className={`text-xs ${DARK_MUTED_TEXT_CLASS}`}>{formatDateTime(notification.event_start)}</span>
      </span>
    </button>
  );
}

/**
 * The bell button with its unread badge and dropdown list.
 *
 * @param props - The academy's subdomain, and what to do when a notification is opened.
 * @returns The bell.
 */
export function NotificationBell({ subdomain, onOpenNotification }: NotificationBellProps): ReactElement {
  const [list, setList] = useState<NotificationList | null>(null);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const refresh = useCallback(() => {
    listNotifications(subdomain)
      .then(setList)
      .catch((error: unknown) => logger.warn("Failed to load notifications", { error }));
  }, [subdomain]);

  useEffect(() => {
    refresh();
    const timer = window.setInterval(refresh, POLL_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [refresh]);

  useEffect(() => {
    if (!open) return;
    function closeOnOutsideClick(event: MouseEvent): void {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    }
    // Esc closes the list and gives focus back to the bell. It runs in the capture phase and marks the
    // key as handled, so the page's own "Esc goes back to the cards" shortcut does not also fire.
    function closeOnEscape(event: KeyboardEvent): void {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpen(false);
      buttonRef.current?.focus();
    }
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape, true);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape, true);
    };
  }, [open]);

  function toggleOpen(): void {
    if (!open) refresh();
    setOpen((isOpen) => !isOpen);
  }

  function handleRowClick(notification: AppNotification): void {
    if (!notification.is_read) {
      setList((current) =>
        current
          ? {
              unread_count: Math.max(current.unread_count - 1, 0),
              results: current.results.map((item) => (item.id === notification.id ? { ...item, is_read: true } : item)),
            }
          : current,
      );
      markNotificationRead(subdomain, notification.id).catch((error: unknown) =>
        logger.warn("Failed to mark notification read", { error }),
      );
    }
    setOpen(false);
    if (notification.event !== null) onOpenNotification(notification);
  }

  function handleMarkAllRead(): void {
    setList((current) =>
      current ? { unread_count: 0, results: current.results.map((item) => ({ ...item, is_read: true })) } : current,
    );
    markAllNotificationsRead(subdomain).catch((error: unknown) =>
      logger.warn("Failed to mark notifications read", { error }),
    );
  }

  const unreadCount = list?.unread_count ?? 0;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={toggleOpen}
        className={`${ROUND_ICON_BUTTON_DARK_CLASS} relative`}
      >
        <BellIcon />
        {unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="absolute -end-0.5 -top-0.5 flex min-w-[18px] items-center justify-center rounded-full bg-coral px-1 text-[10px] font-bold leading-[18px] text-black"
          >
            {unreadCount > MAX_BADGE_COUNT ? `${MAX_BADGE_COUNT}+` : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="region"
          aria-label="Notifications"
          className={`absolute end-0 top-[calc(100%+8px)] z-20 w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl text-white shadow-[0_24px_50px_-22px_rgba(0,0,0,0.6)] ${DARK_GLASS_CLASS}`}
        >
          <div className="flex items-center justify-between border-b border-white/15 px-4 py-1">
            <span className="text-sm font-bold">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className={`min-h-11 rounded-lg px-1 text-xs font-bold uppercase tracking-wide text-mint underline hover:text-white ${DARK_FOCUS_RING_CLASS}`}
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {list === null && <p className={`px-4 py-6 text-center text-sm ${DARK_MUTED_TEXT_CLASS}`}>Loading…</p>}
            {list?.results.length === 0 && (
              <p className={`px-4 py-6 text-center text-sm ${DARK_MUTED_TEXT_CLASS}`}>You&apos;re all caught up.</p>
            )}
            {list?.results.map((notification) => (
              <NotificationRow
                key={notification.id}
                notification={notification}
                onClick={() => handleRowClick(notification)}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
