import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type { EditedImage } from "../types/newpost";
import type { UpdatePostResponse } from "../types/editpost";
export async function createPost(
  caption: string,
  images: EditedImage[],
  hashtags: string[] = [],
  isCloseFriends: boolean = false,
  commentsDisabled: boolean = false,
) {
  const formData = new FormData();
  formData.append("caption", caption);
  images.forEach((image) => {
    formData.append("images", image.file);
  });
  hashtags.forEach((hashtag) => {
    formData.append("hashtags", hashtag);
  });
  formData.append("isCloseFriends", String(isCloseFriends));
  formData.append("commentsDisabled", String(commentsDisabled));
  const response = await authFetch("/api/posts", {
    method: "POST",
    body: formData,
  });

  return handleResponse(response);
}

export async function updatePost(
  postId: number,
  caption: string,
  hashtags: string[] = [],
  isCloseFriends: boolean = false,
  commentsDisabled: boolean = false,
): Promise<UpdatePostResponse> {
  const formData = new FormData();
  formData.append("caption", caption);
  hashtags.forEach((hashtag) => {
    formData.append("hashtags", hashtag);
  });
  formData.append("isCloseFriends", String(isCloseFriends));
  formData.append("commentsDisabled", String(commentsDisabled));

  const response = await authFetch(`/api/posts/${postId}`, {
    method: "PUT",
    body: formData,
  });

  return handleResponse<UpdatePostResponse>(response);
}

export async function deletePost(postId: number): Promise<void> {
  if (!Number.isSafeInteger(postId) || postId < 1) {
    throw new Error("شناسه‌ی پست معتبر نیست");
  }

  const response = await authFetch(`/api/posts/${postId}`, {
    method: "DELETE",
  });

  await handleResponse(response);
}
