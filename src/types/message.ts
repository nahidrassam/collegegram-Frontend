type SendMessageBase = {
  receiver_id: number;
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
}
export interface MessagePost {
  id: number;
  caption: string;
  media: MessagePostImage[];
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
