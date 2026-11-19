import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type {
  NotificationsResponse,
  MarkNotificationReadResponse,
  MarkAllNotificationsReadResponse,
} from "@/types/notification";

export async function getNotifications(
  signal?: AbortSignal,
): Promise<NotificationsResponse> {
  const response = await authFetch("/api/notifications", {
    signal,
  });

  return handleResponse<NotificationsResponse>(response);
}

export async function markNotificationAsRead(
  notificationId: number,
): Promise<MarkNotificationReadResponse> {
  const response = await authFetch(
    `/api/notifications/${notificationId}/read`,
    {
      method: "PATCH",
    },
  );

  return handleResponse<MarkNotificationReadResponse>(response);
}


export async function markAllNotificationsAsRead(): Promise<MarkAllNotificationsReadResponse> {
  const response = await authFetch("/api/notifications/read-all", {
    method: "PATCH",
  });

  return handleResponse<MarkAllNotificationsReadResponse>(response);
}
