import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type { FollowingsResponse, FollowingRelation } from "@/types/follow";
import { MAX_MESSAGE_LENGTH } from "@/types/message";
import type {
  ConversationListItem,
  ConversationsResponse,
  MessageRecipient,
  SendMessageRequestv,
  SendMessageResponse,
} from "@/types/message";

/**
 * فهرست مخاطبان «پیام جدید» از دنبال‌شده‌های کاربر ساخته می‌شود.
 * بک‌اند آن را از `GET /api/users/followings` برمی‌گرداند.
 */
export async function getMessageRecipients(): Promise<MessageRecipient[]> {
  const response = await authFetch("/api/users/followings", {
    method: "GET",
  });

  const result = await handleResponse<FollowingsResponse>(response);

  // بک‌اند برای حساب‌هایی که فهرستشان قابل مشاهده نیست یک رشته برمی‌گرداند.
  if (typeof result.followings === "string") {
    return [];
  }

  const relations: FollowingRelation[] = [
    ...result.followings.followingsWhichFollowByRequestedUser,
    ...result.followings.followingsWhichNotFollowByRequestedUser,
  ];

  return relations
    .map((relation) => relation.following)
    .filter(
      (user) =>
        Number.isSafeInteger(user.id) &&
        user.id !== null &&
        user.id > 0 &&
        typeof user.user_name === "string" &&
        user.user_name.length > 0,
    )
    .map((user) => ({
      id: user.id as number,
      user_name: user.user_name as string,
      display_name: user.profile?.display_name ?? null,
      profile_pic: user.profile?.profile_pic ?? null,
    }));
}

export async function sendMessage(
  input: SendMessageRequestv,
): Promise<SendMessageResponse> {
  if (!Number.isSafeInteger(input.recipientId) || input.recipientId < 1) {
    throw new Error("شناسه‌ی مخاطب معتبر نیست");
  }

  const text = input.text.trim();
  if (text.length < 1 || text.length > MAX_MESSAGE_LENGTH) {
    throw new Error("متن پیام معتبر نیست");
  }

  const response = await authFetch(`/api/user/${input.recipientId}/message`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ type: "TEXT", text }),
  });

  return handleResponse<SendMessageResponse>(response);
}

export async function getConversations(): Promise<ConversationListItem[]> {
  const response = await authFetch("/api/users/conversations", {
    method: "GET",
  });

  const result = await handleResponse<ConversationsResponse>(response);

  return result.conversations
    .filter(
      (conversation) =>
        Number.isSafeInteger(conversation.otherUser.id) &&
        conversation.otherUser.id > 0 &&
        typeof conversation.otherUser.user_name === "string",
    )
    .map((conversation) => {
      const other = conversation.otherUser;

      return {
        id: conversation.id,
        recipient: {
          id: other.id,
          user_name: other.user_name,
          display_name: other.profile?.display_name ?? null,
          profile_pic: other.profile?.profile_pic ?? null,
        },
        lastMessage: conversation.lastMessage ?? null,
      };
    });
}
