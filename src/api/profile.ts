import { handleResponse } from "./auth";
import type {
  UserProfileInfo,
  UpdateProfileRequest,
  PostsInfo,
  GetUserProfileResponse,
} from "../types/profile";

const getTocken = function () {
  return document.cookie
    .split("; ")
    .find((item) => item.startsWith("token="))
    ?.split("=")[1];
};


export async function userProfileInfo(): Promise<UserProfileInfo> {
  const response = await fetch("/api/profile", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getTocken()}`,
    },
  });

  return handleResponse<UserProfileInfo>(response);
}

export async function getPosts(): Promise<PostsInfo> {
  const response = await fetch("/api/users/me/posts", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getTocken()}`,
    },
  });

  return handleResponse<PostsInfo>(response);
}

export async function updateProfile(
  data: UpdateProfileRequest,
): Promise<UserProfileInfo> {
  const formData = new FormData();

  formData.append("display_name", data.display_name);
  formData.append("bio", data.bio);
  formData.append("link", data.link);

  if (data.profile_pic) {
    formData.append("profile_pic", data.profile_pic);
  }

  const response = await fetch("/api/profile", {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${getTocken()}`,
    },
    body: formData,
  });

  return handleResponse<UserProfileInfo>(response);
}

export async function getUserProfileResponse(username: string): Promise<GetUserProfileResponse> {
  const response = await fetch(`/api/profile/${encodeURIComponent(username)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getTocken()}`,
    },
  });
  
  return handleResponse<GetUserProfileResponse>(response);
}
