import { useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";

import {
  acceptFollowRequest,
  followRequest,
  rejectFollowRequest,
} from "@/api/follow";
import {
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/api/notifications";
import { NotificationFilters } from "@/components/notifications/NotificationFilters";
import { NotificationsEmptyState } from "@/components/notifications/NotificationsEmptyState";
import { NotificationList } from "@/components/notifications/NotificationList";
import { useNotifications } from "@/hooks/useNotifications";
import { notifyNotificationsUpdated } from "@/lib/notificationEvents";
import {
  filterNotifications,
  groupNotificationsByDate,
} from "@/lib/notifications";
import type {
  NotificationFilters as NotificationFiltersValue,
  NotificationItem,
} from "@/types/notification";

const defaultFilters: NotificationFiltersValue = {
  type: "ALL",
  readStatus: "ALL",
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "انجام عملیات اعلان ناموفق بود.";
}

export function NotificationsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    notifications,
    isLoading,
    error,
    reloadNotifications,
  } = useNotifications();

  const [filters, setFilters] =
    useState<NotificationFiltersValue>(defaultFilters);
  const [readOverrides, setReadOverrides] = useState<Set<number>>(
    () => new Set(),
  );
  const [hiddenNotificationIds, setHiddenNotificationIds] =
    useState<Set<number>>(() => new Set());
  const [pendingNotificationIds, setPendingNotificationIds] =
    useState<Set<number>>(() => new Set());
  const [isMarkAllPending, setIsMarkAllPending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  // جلوگیری از شروع دوبارهٔ عملیات پیش از به‌روزرسانی state.
  const pendingIdsRef = useRef(new Set<number>());

  const availableNotifications = notifications
    .filter((notification) => !hiddenNotificationIds.has(notification.id))
    .map((notification) =>
      readOverrides.has(notification.id)
        ? { ...notification, is_read: true }
        : notification,
    );

  const filteredNotifications = filterNotifications(
    availableNotifications,
    filters,
  );
  const groups = groupNotificationsByDate(filteredNotifications);

  async function runNotificationAction(
    notification: NotificationItem,
    action: () => Promise<void>,
  ): Promise<boolean> {
    if (pendingIdsRef.current.has(notification.id)) return false;

    pendingIdsRef.current.add(notification.id);
    setPendingNotificationIds(new Set(pendingIdsRef.current));
    setActionError(null);

    try {
      await action();
      return true;
    } catch (actionError) {
      setActionError(getErrorMessage(actionError));
      return false;
    } finally {
      pendingIdsRef.current.delete(notification.id);
      setPendingNotificationIds(new Set(pendingIdsRef.current));
    }
  }

  async function handleRead(notification: NotificationItem) {
    if (notification.is_read) return;

    await runNotificationAction(notification, async () => {
      await markNotificationAsRead(notification.id);
      setReadOverrides((current) => new Set(current).add(notification.id));
      notifyNotificationsUpdated();
    });
  }

  async function handleActorClick(notification: NotificationItem) {
    if (!notification.actor) return;

    if (!notification.is_read) {
      await handleRead(notification);
    }

    navigate(`/profile/${encodeURIComponent(notification.actor.user_name)}`);
  }

  async function handlePostClick(notification: NotificationItem) {
    if (!notification.post) return;

    if (!notification.is_read) {
      await handleRead(notification);
    }

    navigate(`/posts/${notification.post.id}`, {
      state: { backgroundLocation: location },
    });
  }

  async function handleAccept(notification: NotificationItem) {
    const actorId = notification.actor?.id;
    if (!actorId) return;

    await runNotificationAction(notification, async () => {
      await acceptFollowRequest(actorId);

      const response = await getNotifications();
      const acceptedFollowNotification = response.result.find(
        (item) =>
          item.type === "FOLLOW" &&
          item.actor?.id === actorId &&
          !item.is_read,
      );

      if (acceptedFollowNotification) {
        await markNotificationAsRead(acceptedFollowNotification.id);
        setReadOverrides((current) =>
          new Set(current).add(acceptedFollowNotification.id),
        );
      }

      notifyNotificationsUpdated();
      reloadNotifications();
    });
  }

  async function handleReject(notification: NotificationItem) {
    if (!notification.actor) return;

    await runNotificationAction(notification, async () => {
      await rejectFollowRequest(notification.actor!.id);
      setHiddenNotificationIds(
        (current) => new Set(current).add(notification.id),
      );
      notifyNotificationsUpdated();
      reloadNotifications();
    });
  }

  async function handleFollow(notification: NotificationItem) {
    if (!notification.actor) return;

    await runNotificationAction(notification, async () => {
      await followRequest(notification.actor!.id);
      reloadNotifications();
    });
  }

  async function handleMarkAllAsRead() {
    if (isMarkAllPending) return;

    setIsMarkAllPending(true);
    setActionError(null);

    try {
      await markAllNotificationsAsRead();
      setReadOverrides(
        (current) =>
          new Set([
            ...current,
            ...notifications.map((notification) => notification.id),
          ]),
      );
      notifyNotificationsUpdated();
    } catch (markAllError) {
      setActionError(getErrorMessage(markAllError));
    } finally {
      setIsMarkAllPending(false);
    }
  }

  if (isLoading) {
    return (
      <p dir="rtl" className="p-8 text-sm text-[#78716C]">
        در حال بارگذاری اعلان‌ها...
      </p>
    );
  }

  if (error) {
    return (
      <div dir="rtl" role="alert" className="p-8 text-center">
        <p className="mb-4 text-sm text-red-600">{error}</p>
        <button
          type="button"
          onClick={reloadNotifications}
          className="notification-action-button text-[#C44A21]"
        >
          تلاش دوباره
        </button>
      </div>
    );
  }

  return (
    <div dir="rtl" className="flex min-h-0 w-full flex-col gap-6 px-6 py-4">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-[#292524]">اعلان‌ها</h1>

        <button
          type="button"
          disabled={
            isMarkAllPending ||
            !notifications.some(
              (notification) =>
                !notification.is_read &&
                !readOverrides.has(notification.id),
            )
          }
          onClick={handleMarkAllAsRead}
          className="shrink-0 text-sm font-semibold text-[#C44A21] disabled:opacity-50"
        >
          {isMarkAllPending ? "در حال انجام..." : "همه خوانده شد"}
        </button>
      </header>

      <NotificationFilters value={filters} onChange={setFilters} />

      {actionError && (
        <p role="alert" className="text-sm text-red-600">
          {actionError}
        </p>
      )}

      {groups.length === 0 ? (
        <NotificationsEmptyState
          isFiltered={availableNotifications.length > 0}
        />
      ) : (
        <NotificationList
          groups={groups}
          pendingNotificationIds={pendingNotificationIds}
          onRead={handleRead}
          onActorClick={handleActorClick}
          onPostClick={handlePostClick}
          onAccept={handleAccept}
          onReject={handleReject}
          onFollow={handleFollow}
        />
      )}
    </div>
  );
}
