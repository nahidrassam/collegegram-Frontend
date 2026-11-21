import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type { ApiResponse } from "@/types/postDetail";

export interface SavedPostState {
  isSaved: boolean;
}

function assertValidPostId(postId: number): void {
  if (!Number.isSafeInteger(postId) || postId < 1) {
    throw new Error("شناسه‌ی پست معتبر نیست");
  }
}

export async function savePost(
  postId: number,
): Promise<ApiResponse<SavedPostState>> {
  assertValidPostId(postId);

  const response = await authFetch(`/api/posts/${postId}/save`, {
    method: "PUT",
  });

  return handleResponse<ApiResponse<SavedPostState>>(response);
}

export async function unsavePost(
  postId: number,
): Promise<ApiResponse<SavedPostState>> {
  assertValidPostId(postId);

  const response = await authFetch(`/api/posts/${postId}/save`, {
    method: "DELETE",
  });

  return handleResponse<ApiResponse<SavedPostState>>(response);
}
