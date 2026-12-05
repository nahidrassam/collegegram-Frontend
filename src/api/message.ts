import type {
  ConversationMessagesResponse,
  ConversationsResponse,
  SendMessageRequest,
  SendMessageResponse,
} from "@/types/message";
import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";

export async function sendMessage(
  message: SendMessageRequest,
): Promise<SendMessageResponse> {
  const formData = new FormData();

  if (message.reply_to_id != null) {
    formData.append("reply_to_id", String(message.reply_to_id));
  }
  formData.append("type", message.type);
  if (message.text !== undefined) {
    formData.append("text", message.text);
  }

  if (message.type === "IMAGE") {
    formData.append("image", message.image);
  }

  if (message.type === "POST") {
    formData.append("post_id", String(message.post_id));
  }

  if (message.type === "STORY_REPLY") {
    formData.append("story_id", String(message.story_id));
  }
  const response = await authFetch(
    `/api/user/${encodeURIComponent(String(message.receiver_id))}/message`,
    {
      method: "POST",
      headers: {},
      body: formData,
    },
  );

  return handleResponse<SendMessageResponse>(response);
}

export async function GetAllConversations(): Promise<ConversationsResponse> {
  const response = await authFetch(`/api/users/conversations`, {
    method: "GET",
    headers: {},
  });

  return handleResponse<ConversationsResponse>(response);
}

export async function markConversationRead(receiverId: number, throughMessageId: number) {
  const response = await authFetch(`/api/users/${receiverId}/conversation/read`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ throughMessageId }),
  });
  return handleResponse<{ success: boolean; count: number }>(response);
}

export async function GetAConversation(
  reciever_id: number,
): Promise<ConversationMessagesResponse> {
  const response = await authFetch(
    `/api/users/${encodeURIComponent(String(reciever_id))}/conversation`,
    {
      method: "GET",
      headers: {},
    },
  );

  return handleResponse<ConversationMessagesResponse>(response);
}
