import { handleResponse } from "./auth";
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
  const token = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("token="))
    ?.split("=")[1];
  if (!token) {
    throw new Error("برای ساخت پست ابتدا وارد حساب کاربری شو.");
  }

  const response = await fetch("/api/posts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return handleResponse(response);
}
