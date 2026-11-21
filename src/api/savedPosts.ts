import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type { ApiResponse } from "@/types/postDetail";
import type { SavedPostsResponse } from "@/types/profile";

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

export async function getSavedPosts(
  page = 1,
  limit = 20,
): Promise<SavedPostsResponse> {
  if (
    !Number.isSafeInteger(page) ||
    page < 1 ||
    !Number.isSafeInteger(limit) ||
    limit < 1 ||
    limit > 50
  ) {
    throw new Error("مقادیر صفحه‌بندی معتبر نیست");
  }

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const response = await authFetch(`/api/users/me/saved?${params.toString()}`, {
    method: "GET",
  });

  return handleResponse<SavedPostsResponse>(response);
}
