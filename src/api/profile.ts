import type {
  UserProfileInfo,
  UpdateProfileRequest,
  UpdateProfileResponse,
  PostsInfo,
} from "../types/profile";

import { handleResponse } from "./auth";

export async function userProfileInfo(): Promise<UserProfileInfo> {
  const token = document.cookie
    .split("; ")
    .find((item) => item.startsWith("token="))
    ?.split("=")[1];

  const response = await fetch("/api/profile", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse<UserProfileInfo>(response);
}

export async function getPosts():Promise<PostsInfo> {
    const token = document.cookie
    .split("; ")
    .find((item) => item.startsWith("token="))
    ?.split("=")[1];

    const response = await fetch("/api/users/me/posts", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  return handleResponse<PostsInfo>(response);

}

export async function updateProfile(
  data: UpdateProfileRequest
): Promise<UserProfileInfo> {
  const formData = new FormData();

  formData.append("display_name", data.display_name);
  formData.append("bio", data.bio);
  formData.append("link", data.link);

  if (data.profile_pic) {
    formData.append("profile_pic", data.profile_pic);
  }

  const token = document.cookie
    .split("; ")
    .find((item) => item.startsWith("token="))
    ?.split("=")[1];

  const response = await fetch("/api/profile", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  return handleResponse<UserProfileInfo>(response);
}
