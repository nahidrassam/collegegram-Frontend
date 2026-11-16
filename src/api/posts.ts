import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type { EditedImage } from "../types/newpost";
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
