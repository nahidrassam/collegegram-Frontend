import type {
  NotificationFilters,
  NotificationItem,
} from "@/types/notification";

type NotificationGroupKey =
  | "today"
  | "yesterday"
  | "thisWeek"
  | "older";

export interface NotificationGroup {
  key: NotificationGroupKey;
  label: string;
  items: NotificationItem[];
}

export function filterNotifications(
  notifications: readonly NotificationItem[],
  filters: NotificationFilters,
): NotificationItem[] {
  return notifications.filter((notification) => {
    const matchesType =
      filters.type === "ALL" ||
      notification.type === filters.type;

    const matchesReadStatus =
      filters.readStatus === "ALL" ||
      (filters.readStatus === "READ" && notification.is_read) ||
      (filters.readStatus === "UNREAD" && !notification.is_read);

    return matchesType && matchesReadStatus;
  });
}

export function sortNotifications(
  notifications: readonly NotificationItem[],
): NotificationItem[] {
  return [...notifications].sort((a, b) => {
    const dateDifference =
      new Date(b.created_at).getTime() -
      new Date(a.created_at).getTime();

    // برای تاریخ‌های یکسان، ترتیب ثابت نگه داشته می‌شود.
    return dateDifference || b.id - a.id;
  });
}

export function groupNotificationsByDate(
  notifications: readonly NotificationItem[],
  now: Date = new Date(),
): NotificationGroup[] {
  const today = new Date(now);
  today.setHours(0, 0, 0, 0);

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);

  const weekStart = new Date(today);

  // در JavaScript شنبه شمارهٔ ۶ است.
  const daysSinceSaturday = (today.getDay() + 1) % 7;
  weekStart.setDate(weekStart.getDate() - daysSinceSaturday);

  const groups: NotificationGroup[] = [
    { key: "today", label: "امروز", items: [] },
    { key: "yesterday", label: "دیروز", items: [] },
    { key: "thisWeek", label: "این هفته", items: [] },
    { key: "older", label: "قدیمی‌تر", items: [] },
  ];

  for (const notification of sortNotifications(notifications)) {
    const createdAt = new Date(notification.created_at).getTime();

    if (createdAt >= today.getTime()) {
      groups[0].items.push(notification);
    } else if (createdAt >= yesterday.getTime()) {
      groups[1].items.push(notification);
    } else if (createdAt >= weekStart.getTime()) {
      groups[2].items.push(notification);
    } else {
      groups[3].items.push(notification);
    }
  }

  return groups.filter((group) => group.items.length > 0);
}
