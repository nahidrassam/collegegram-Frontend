import type {
  NotificationActor,
  NotificationType,
} from "@/types/notification";

interface NotificationFollowActionsProps {
  type: NotificationType;
  followStatus: NotificationActor["follow_status"];
  isPending: boolean;
  onAccept: () => void;
  onReject: () => void;
  onFollow: () => void;
}

export function NotificationFollowActions({
  type,
  followStatus,
  isPending,
  onAccept,
  onReject,
  onFollow,
}: NotificationFollowActionsProps) {
  if (type !== "FOLLOW" && type !== "FOLLOW_REQUEST") {
    return null;
  }

  return (
    <div
      dir="rtl"
      role="group"
      aria-label="عملیات دنبال‌کردن"
      aria-busy={isPending}
      className="flex shrink-0 flex-row items-center justify-center gap-2"
      onClick={(event) => event.stopPropagation()}
    >
      {type === "FOLLOW_REQUEST" ? (
        <>
          <button
            type="button"
            disabled={isPending}
            onClick={onAccept}
            className="notification-action-button bg-[#C44A21] text-white"
          >
            قبول
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={onReject}
            className="notification-action-button border border-[#E6E2DC] text-[#57534E]"
          >
            رد
          </button>
        </>
      ) : followStatus === "ACCEPTED" ? (
        <span className="text-sm text-[#57534E]">
          دنبال می‌کنید
        </span>
      ) : followStatus === "PENDING" ? (
        <span className="text-sm text-[#57534E]">
          درخواست شد
        </span>
      ) : (
        <button
          type="button"
          disabled={isPending}
          onClick={onFollow}
          className="notification-action-button text-[#C44A21]"
        >
          دنبال کردن
        </button>
      )}
    </div>
  );
}
