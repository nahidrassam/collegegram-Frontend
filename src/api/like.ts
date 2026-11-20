import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";

export interface PostLikeState {
  likeCount: number;
  isLiked: boolean;
}

export interface PostLikeResponse {
  success: boolean;
  message: string;
  data: PostLikeState;
}

export async function likePost(postId: number): Promise<PostLikeResponse> {
  const response = await authFetch(`/api/posts/${postId}/like`, {
    method: "PUT",
  });

  return handleResponse<PostLikeResponse>(response);
}

export async function unlikePost(postId: number): Promise<PostLikeResponse> {
  const response = await authFetch(`/api/posts/${postId}/like`, {
    method: "DELETE",
  });

  return handleResponse<PostLikeResponse>(response);
}
