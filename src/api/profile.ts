import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type {
  UserProfileInfo,
  UpdateProfileRequest,
  PostsInfo,
  GetUserProfileResponse,
} from "../types/profile";



export async function userProfileInfo(): Promise<UserProfileInfo> {
  const response = await authFetch("/api/profile", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return handleResponse<UserProfileInfo>(response);
}

export async function getPosts(): Promise<PostsInfo> {
  const response = await authFetch("/api/users/me/posts", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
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

  const response = await authFetch("/api/profile", {
    method: "PUT",
    headers: {
    },
    body: formData,
  });

  return handleResponse<UserProfileInfo>(response);
}

export async function getUserProfileResponse(username: string): Promise<GetUserProfileResponse> {
  const response = await authFetch(`/api/profile/${encodeURIComponent(username)}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
  });
  
  return handleResponse<GetUserProfileResponse>(response);
}

export async function updatePrivacy(isPrivate: boolean) {
  const response = await authFetch("/api/privacy", {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ is_private: isPrivate }),
  });

  return handleResponse<{
    success: boolean;
    message: string;
    data: { id: number; is_private: boolean };
  }>(response);
}
