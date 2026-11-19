import { NotificationItem as NotificationCard } from "./NotificationItem";
import type { NotificationGroup } from "@/lib/notifications";
import type { NotificationItem as NotificationData } from "@/types/notification";

type NotificationActionHandler = (
  notification: NotificationData,
) => void;

interface NotificationListProps {
  groups: readonly NotificationGroup[];
  pendingNotificationIds: ReadonlySet<number>;
  onRead: NotificationActionHandler;
  onActorClick: NotificationActionHandler;
  onPostClick: NotificationActionHandler;
  onAccept: NotificationActionHandler;
  onReject: NotificationActionHandler;
  onFollow: NotificationActionHandler;
}

export function NotificationList({
  groups,
  pendingNotificationIds,
  onRead,
  onActorClick,
  onPostClick,
  onAccept,
  onReject,
  onFollow,
}: NotificationListProps) {
  return (
    <div dir="rtl" className="flex flex-col gap-6">
      {groups.map((group) => (
        <section
          key={group.key}
          aria-labelledby={`notification-group-${group.key}`}
          className="flex flex-col gap-3"
        >
          <h2
            id={`notification-group-${group.key}`}
            className="text-sm font-semibold text-[#78716C]"
          >
            {group.label}
          </h2>

          <ul className="flex list-none flex-col gap-2 p-0">
            {group.items.map((notification) => (
              <li key={notification.id}>
                <NotificationCard
                  notification={notification}
                  isPending={pendingNotificationIds.has(notification.id)}
                  onRead={() => onRead(notification)}
                  onActorClick={() => onActorClick(notification)}
                  onPostClick={() => onPostClick(notification)}
                  onAccept={() => onAccept(notification)}
                  onReject={() => onReject(notification)}
                  onFollow={() => onFollow(notification)}
                />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
