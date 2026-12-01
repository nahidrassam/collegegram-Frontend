export const MESSAGES_UPDATED_EVENT = "messages:updated";

export function notifyMessagesUpdated(): void {
  window.dispatchEvent(new Event(MESSAGES_UPDATED_EVENT));
}
