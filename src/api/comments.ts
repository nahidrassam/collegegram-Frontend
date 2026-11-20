import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type {
  ApiResponse,
  CommentLikeState,
  CommentListData,
  CommentRepliesData,
  CreatedComment,
  CreatedReply,
} from "@/types/postDetail";

function assertValidId(id: number, label: string): void {
  if (!Number.isSafeInteger(id) || id < 1) {
    throw new Error(`${label} معتبر نیست`);
  }
}

function validateContent(content: string): string {
  const trimmed = content.trim();

  if (!trimmed) {
    throw new Error("متن دیدگاه نمی‌تواند خالی باشد");
  }

  if (trimmed.length > 2000) {
    throw new Error("متن دیدگاه نباید بیشتر از ۲۰۰۰ نویسه باشد");
  }

  return trimmed;
}

function validatePagination(page: number, limit: number): void {
  if (!Number.isSafeInteger(page) || page < 1) {
    throw new Error("شماره‌ی صفحه معتبر نیست");
  }

  if (!Number.isSafeInteger(limit) || limit < 1 || limit > 50) {
    throw new Error("تعداد دیدگاه در صفحه باید بین ۱ تا ۵۰ باشد");
  }
}

export async function getPostComments(
  postId: number,
  page = 1,
  limit = 20,
): Promise<ApiResponse<CommentListData>> {
  assertValidId(postId, "شناسه‌ی پست");
  validatePagination(page, limit);

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  const response = await authFetch(
    `/api/posts/${postId}/comments?${params.toString()}`,
    { method: "GET" },
  );

  return handleResponse<ApiResponse<CommentListData>>(response);
}

export async function createPostComment(
  postId: number,
  content: string,
): Promise<ApiResponse<CreatedComment>> {
  assertValidId(postId, "شناسه‌ی پست");

  const response = await authFetch(`/api/posts/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: validateContent(content) }),
  });

  return handleResponse<ApiResponse<CreatedComment>>(response);
}

export async function getCommentReplies(
  commentId: number,
): Promise<ApiResponse<CommentRepliesData>> {
  assertValidId(commentId, "شناسه‌ی دیدگاه");

  const response = await authFetch(`/api/comments/${commentId}/replies`, {
    method: "GET",
  });

  return handleResponse<ApiResponse<CommentRepliesData>>(response);
}

export async function createCommentReply(
  commentId: number,
  content: string,
): Promise<ApiResponse<CreatedReply>> {
  assertValidId(commentId, "شناسه‌ی دیدگاه");

  const response = await authFetch(`/api/comments/${commentId}/replies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: validateContent(content) }),
  });

  return handleResponse<ApiResponse<CreatedReply>>(response);
}

export async function likeComment(
  commentId: number,
): Promise<ApiResponse<CommentLikeState>> {
  assertValidId(commentId, "شناسه‌ی دیدگاه");

  const response = await authFetch(`/api/comments/${commentId}/like`, {
    method: "PUT",
  });

  return handleResponse<ApiResponse<CommentLikeState>>(response);
}

export async function unlikeComment(
  commentId: number,
): Promise<ApiResponse<CommentLikeState>> {
  assertValidId(commentId, "شناسه‌ی دیدگاه");

  const response = await authFetch(`/api/comments/${commentId}/like`, {
    method: "DELETE",
  });

  return handleResponse<ApiResponse<CommentLikeState>>(response);
}
