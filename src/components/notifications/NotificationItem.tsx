import { useState } from "react";
import {
  AtSign,
  Heart,
  ImageOff,
  MessageCircle,
  UserPlus,
  UserRoundCheck,
} from "lucide-react";

import type {
  NotificationItem as NotificationData,
  NotificationType,
} from "@/types/notification";
import { NotificationFollowActions } from "./NotificationFollowActions";

interface NotificationItemProps {
  notification: NotificationData;
  isPending: boolean;
  onRead: () => void;
  onActorClick: () => void;
  onPostClick: () => void;
  onAccept: () => void;
  onReject: () => void;
  onFollow: () => void;
}

const fallbackActorImage = "/images/unKnownFace.jpg";

const notificationContent = {
  LIKE: {
    text: "پست را پسندید.",
    icon: Heart,
    iconClassName: "bg-[#C44A21]",
  },
  COMMENT: {
    text: "برای پست دیدگاه گذاشت.",
    icon: MessageCircle,
    iconClassName: "bg-[#C44A21]",
  },
  FOLLOW: {
    text: "شروع به دنبال‌کردنت کرد.",
    icon: UserRoundCheck,
    iconClassName: "bg-[#15803D]",
  },
  FOLLOW_REQUEST: {
    text: "درخواست دنبال‌کردن فرستاد.",
    icon: UserPlus,
    iconClassName: "bg-[#15803D]",
  },
  MENTION: {
    text: "تو را منشن کرد.",
    icon: AtSign,
    iconClassName: "bg-[#C44A21]",
  },
} satisfies Record<
  NotificationType,
  {
    text: string;
    icon: typeof Heart;
    iconClassName: string;
  }
>;

function getImagePath(
  path: string | null | undefined,
): string | undefined {
  if (!path) return undefined;

  return path.startsWith("/") ? path : `/${path}`;
}

export function NotificationItem({
  notification,
  isPending,
  onRead,
  onActorClick,
  onPostClick,
  onAccept,
  onReject,
  onFollow,
}: NotificationItemProps) {
  const [failedActorImage, setFailedActorImage] = useState<string | null>(null);
  const [failedPostImage, setFailedPostImage] = useState<string | null>(null);

  const { actor, post } = notification;
  const content =
    notification.type === "LIKE" && notification.story
      ? {
          ...notificationContent.LIKE,
          text: "استوری‌ات را پسندید.",
        }
      : notificationContent[notification.type];
  const ActionIcon = content.icon;

  const actorName =
    actor?.profile?.display_name || actor?.user_name || "کاربر حذف‌شده";
  const actorImagePath = getImagePath(actor?.profile?.profile_pic);
  const actorImage =
    actorImagePath && actorImagePath !== failedActorImage
      ? actorImagePath
      : fallbackActorImage;

  const postImage = getImagePath(post?.media[0]?.image_url);
  const showPostImage = Boolean(postImage) && postImage !== failedPostImage;

  const isPostNotification =
    notification.type === "LIKE" ||
    notification.type === "COMMENT" ||
    notification.type === "MENTION";

  return (
    <article
      dir="rtl"
      aria-label={`اعلان ${actorName}`}
      aria-busy={isPending}
      onClick={() => {
        if (!isPending && !notification.is_read) onRead();
      }}
      className={[
        "relative flex items-center gap-3 rounded-2xl border",
        "border-[#EBE9E4] p-4",
        notification.is_read ? "bg-white" : "bg-[#F8F7F5]",
      ].join(" ")}
    >
      {!notification.is_read && (
        <span
          aria-label="خوانده‌نشده"
          className="size-2 shrink-0 rounded-full bg-[#C44A21]"
        />
      )}

      <button
        type="button"
        disabled={!actor || isPending}
        aria-label={`نمایش پروفایل ${actorName}`}
        onClick={(event) => {
          event.stopPropagation();
          onActorClick();
        }}
        className="relative shrink-0 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C44A21]"
      >
        <img
          src={actorImage}
          alt=""
          className="size-12 rounded-full object-cover"
          onError={() => {
            if (actorImage !== fallbackActorImage) {
              setFailedActorImage(actorImage);
            }
          }}
        />

        <span
          aria-hidden="true"
          className={`absolute -bottom-1 -left-1 rounded-md border-2 border-white p-0.5 text-white ${content.iconClassName}`}
        >
          <ActionIcon className="size-3.5" />
        </span>
      </button>

      <div className="min-w-0 flex-1">
        <p className="break-words text-sm leading-6 text-[#292524]">
          <button
            type="button"
            disabled={!actor || isPending}
            onClick={(event) => {
              event.stopPropagation();
              onActorClick();
            }}
            className="rounded font-semibold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C44A21]"
          >
            {actorName}
          </button>{" "}
          {content.text}
        </p>

        {!notification.is_read && (
          <button
            type="button"
            disabled={isPending}
            onClick={(event) => {
              event.stopPropagation();
              onRead();
            }}
            className="sr-only focus:not-sr-only focus:mt-2 focus:rounded focus:p-2"
          >
            علامت‌گذاری به‌عنوان خوانده‌شده
          </button>
        )}

      </div>

      {actor && (
        <NotificationFollowActions
          type={notification.type}
          followStatus={actor.follow_status}
          isPending={isPending}
          onAccept={onAccept}
          onReject={onReject}
          onFollow={onFollow}
        />
      )}

      {isPostNotification && post && (
        <button
          type="button"
          disabled={isPending}
          aria-label="نمایش پست مرتبط با اعلان"
          onClick={(event) => {
            event.stopPropagation();
            onPostClick();
          }}
          className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#E6E2DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C44A21]"
        >
          {showPostImage ? (
            <img
              src={postImage}
              alt=""
              className="size-full object-cover"
              onError={() => {
                if (postImage) setFailedPostImage(postImage);
              }}
            />
          ) : (
            <ImageOff
              aria-hidden="true"
              className="size-5 text-[#78716C]"
            />
          )}
        </button>
      )}
    </article>
  );
}
