import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type {
  ConversationListResponse,
  SharePostRequest,
  SharePostResponse,
  ShareRecipient,
} from "@/types/sharePost";
import { MAX_SHARE_RECIPIENTS } from "@/types/sharePost";

export async function getShareRecipients(): Promise<ShareRecipient[]> {
  const response = await authFetch("/api/users/conversations", {
    method: "GET",
  });

  const result =
    await handleResponse<ConversationListResponse>(response);

  return result.conversations
    .map((conversation) => conversation.otherUser)
    .filter(
      (recipient) =>
        Number.isSafeInteger(recipient.id) &&
        recipient.id > 0 &&
        typeof recipient.user_name === "string",
    );
}

export async function sharePost(
  input: SharePostRequest,
): Promise<SharePostResponse> {
  if (!Number.isSafeInteger(input.postId) || input.postId < 1) {
    throw new Error("شناسه‌ی پست معتبر نیست");
  }

  if (
    input.recipientIds.length < 1 ||
    input.recipientIds.length > MAX_SHARE_RECIPIENTS ||
    input.recipientIds.some(
      (id) => !Number.isSafeInteger(id) || id < 1,
    ) ||
    new Set(input.recipientIds).size !== input.recipientIds.length
  ) {
    throw new Error("فهرست مخاطبان معتبر نیست");
  }

  const response = await authFetch("/api/posts/share", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });

  return handleResponse<SharePostResponse>(response);
}
