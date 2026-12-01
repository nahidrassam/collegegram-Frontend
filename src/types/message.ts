export const MAX_MESSAGE_LENGTH = 5000;

export interface MessageRecipient {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
}

export interface SendMessageRequest {
  recipientId: number;
  text: string;
}

export interface SentMessageData {
  id: number;
  conversation_id: number;
  sender_id: number;
  type: "TEXT" | "IMAGE" | "POST" | "STORY_REPLY";
  text: string | null;
  image_url: string | null;
  post_id: number | null;
  story_id: number | null;
  sent_at: string;
  is_sent: boolean;
  is_seen: boolean;
}

export interface SendMessageResponse {
  success: boolean;
  message: string;
  messages: {
    id: number;
    user_low_id: number;
    user_high_id: number;
    updated_at: string;
    messages: SentMessageData[];
  };
}

export interface ConversationListItem {
  id: number;
  recipient: MessageRecipient;
  lastMessage: SentMessageData | null;
}

export interface ConversationsResponse {
  success: boolean;
  message: string;
  conversations: Array<{
    id: number;
    otherUser: {
      id: number;
      user_name: string;
      profile: {
        profile_pic: string | null;
        display_name: string | null;
      } | null;
    };
    lastMessage: SentMessageData | null;
  }>;
}
