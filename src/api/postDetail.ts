import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type { ApiResponse, PostDetail } from "@/types/postDetail";

function assertValidPostId(postId: number): void {
  if (!Number.isSafeInteger(postId) || postId < 1) {
    throw new Error("شناسه‌ی پست معتبر نیست");
  }
}

export async function getPostDetail(
  postId: number,
): Promise<ApiResponse<PostDetail>> {
  assertValidPostId(postId);

  const response = await authFetch(`/api/posts/${postId}`, {
    method: "GET",
  });

  return handleResponse<ApiResponse<PostDetail>>(response);
}
