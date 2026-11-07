import type {
  UserProfileInfo,
  UpdateProfileRequest,
  UpdateProfileResponse
} from "../types/profile";

import { handleResponse } from "./auth";

export async function userProfileInfo (): Promise<UserProfileInfo> {
    const response = await fetch("/profile", {
        method: "GET",
        headers: {
            "Content-Type": "application/json"
        },
    });
    return handleResponse<UserProfileInfo>(response);
}





export async function updateProfile(
  data: UpdateProfileRequest
): Promise<UpdateProfileResponse> {
  const formData = new FormData();

  formData.append("display_name", data.display_name);
  formData.append("bio", data.bio);
  formData.append("link", data.link);

  if (data.profile_pic) {
    formData.append("profile_pic", data.profile_pic);
  }

  const response = await fetch("/profile", {
    method: "PUT",
    body: formData,
  });

  return handleResponse<UpdateProfileResponse>(response);
}