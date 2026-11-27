export const MAX_SHARE_RECIPIENTS = 50;

export interface ShareRecipient {
  id: number;
  user_name: string;
  profile: {
    profile_pic: string | null;
    display_name: string | null;
  } | null;
}

export interface SharePostRequest {
  postId: number;
  recipientIds: number[];
}

export type ShareFailureReason =
  | "SELF"
  | "NO_CONVERSATION"
  | "NO_ACCESS"
  | "BLOCKED";

export interface ShareRecipientResult {
  recipientId: number;
  sent: boolean;
  messageId?: number;
  reason?: ShareFailureReason;
}

export interface SharePostResponse {
  success: boolean;
  message: string;
  data: {
    postId: number;
    results: ShareRecipientResult[];
  };
}

export interface ConversationListResponse {
  success: boolean;
  message: string;
  conversations: Array<{
    otherUser: ShareRecipient;
  }>;
}
