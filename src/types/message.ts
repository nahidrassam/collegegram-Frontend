type SendMessageBase = {
  receiver_id: number;
  reply_to_id?: number | null;
};

export type SendMessageRequest = SendMessageBase &
  (
    | {
        type: "TEXT";
        text: string;
      }
    | {
        type: "IMAGE";
        image: File;
        text?: string;
      }
    | {
        type: "POST";
        post_id: number;
        text?: string;
      }
    | {
        type: "STORY_REPLY";
        story_id: number;
        text: string;
      }
  );
export interface SendMessageResponse {
  success: boolean;
  message: string;
  messages: {
    id: number;
    user_low_id: number;
    user_high_id: number;
    created_at: string;
    updated_at: string;
    messages: Message[];
  };
}

export interface ReplyTargetMessage {
  id: number;
  type: MessageType;
  text: string | null;
  image_url: string | null;
  post_id: number | null;
  story_id: number | null;
  sender: {
    id: number;
    user_name: string;
    profile: {
      display_name: string | null;
    } | null;
  };
}

export type ReplyPreviewContent = Pick<
  Message,
  "type" | "text" | "image_url" | "post_id" | "story_id"
>;
export interface OtherUser {
  id: number;
  user_name: string;
  profile: ProfileInfo | null;
}

export interface Conversation {
  id: number;
  user_low_id: number;
  user_high_id: number;
  created_at: string;
  updated_at: string;
  otherUser: OtherUser;
  lastMessage: Message | null;
  unreadCount?: number;
}
export interface ConversationsResponse {
  success: boolean;
  message: string;
  conversations: Conversation[];
}

export type MessageType = "TEXT" | "IMAGE" | "STORY_REPLY" | "POST";

export interface Message {
  id: number;
  conversation_id: number;
  sender_id: number;
  type: MessageType;
  text: string | null;
  image_url: string | null;
  post_id: number | null;
  story_id: number | null;
  sent_at: string;
  is_sent: boolean;
  is_seen: boolean;
  post?: MessagePost | null;
  story?: MessageStory | null;
  reply_to_id?: number | null;
  reply_to?: ReplyTargetMessage | null;
}
export interface MessagePost {
  id: number;
  caption: string;
  media: MessagePostImage[];
  user: {
    id: number;
    user_name: string;
    profile: {
      display_name: string | null;
      profile_pic: string | null;
    } | null;
  };
}

export interface MessagePostImage {
  id: number;
  image_url: string;
  position: number;
}

export interface MessageStory {
  id: number;
  type: "IMAGE" | "VIDEO" | "TEXT";
  media_url: string | null;
  text: string | null;
  created_at: string;
  expires_at: string;
}
export interface ConversationMessagesResponse {
  success: boolean;
  message: string;
  alllMessages: {
    id: number;
    user_low_id: number;
    user_high_id: number;
    created_at: string;
    updated_at: string;
    messages: Message[];
    otherUser: OtherUser;
  } | null;
}
interface ProfileInfo {
  profile_pic: string | null;
  display_name: string | null;
}

export const MAX_MESSAGE_LENGTH = 5000;

export interface MessageRecipient {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
}

export interface SendMessageRequestv {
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

// export interface SendMessageResponse {
//   success: boolean;
//   message: string;
//   messages: {
//     id: number;
//     user_low_id: number;
//     user_high_id: number;
//     updated_at: string;
//     messages: SentMessageData[];
//   };
// }

export interface ConversationListItem {
  id: number;
  recipient: MessageRecipient;
  lastMessage: SentMessageData | null;
}

// export interface ConversationsResponse {
//   success: boolean;
//   message: string;
//   conversations: Array<{
//     id: number;
//     otherUser: {
//       id: number;
//       user_name: string;
//       profile: {
//         profile_pic: string | null;
//         display_name: string | null;
//       } | null;
//     };
//     lastMessage: SentMessageData | null;
//   }>;
// }
