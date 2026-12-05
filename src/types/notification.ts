export type NotificationType =
  | "LIKE"
  | "COMMENT"
  | "FOLLOW"
  | "FOLLOW_REQUEST"
  | "MENTION";

export type NotificationTypeFilter = NotificationType | "ALL";
export type NotificationReadFilter = "ALL" | "READ" | "UNREAD";

export interface NotificationFilters {
  type: NotificationTypeFilter;
  readStatus: NotificationReadFilter;
}

export interface NotificationActor {
  id: number;
  user_name: string;
  profile: {
    profile_pic: string | null;
    display_name: string | null;
  } | null;
  follow_status: "PENDING" | "ACCEPTED" | null;
}

export interface NotificationItem {
  id: number;
  type: NotificationType;
  is_read: boolean;

 
  created_at: string;

  actor: NotificationActor | null;

  post: {
    id: number;
    user: {
      user_name: string;
    };
    media: {
      image_url: string;
    }[];
  } | null;

  comment: {
    id: number;
    content: string;
  } | null;

  story: {
    id: number;
    type: "IMAGE" | "VIDEO" | "TEXT";
    media_url: string | null;
    text: string | null;
  } | null;
}

export interface NotificationsResponse {
  success: boolean;
  result: NotificationItem[];
}

export interface MarkNotificationReadResponse {
  success: boolean;
  message: string;
}

export interface MarkAllNotificationsReadResponse
  extends MarkNotificationReadResponse {
  result: {
    count: number;
  };
}
