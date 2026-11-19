export const NOTIFICATIONS_UPDATED_EVENT = "notifications:updated";

export function notifyNotificationsUpdated(): void {
  window.dispatchEvent(new Event(NOTIFICATIONS_UPDATED_EVENT));
}
