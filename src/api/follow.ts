import type {
  FollowersResponse,
  FollowingsResponse,
} from "@/types/follow";
import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
export interface FollowActionResponse {
  success: boolean;
  message: string;
}

export interface FollowResponse extends FollowActionResponse {
  result: {
    user_name: string;
    is_private: boolean;
    status: "PENDING" | "ACCEPTED";
  };
}

export async function followRequest(
  userId: number,
): Promise<FollowResponse> {
  const response = await authFetch(`/api/users/${userId}/follow`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return handleResponse<FollowResponse>(response);
}

export async function unfollowRequest(
  userId: number,
): Promise<FollowActionResponse> {
  const response = await authFetch(`/api/users/${userId}/follow`, {
    method: "DELETE",
  });

  return handleResponse<FollowActionResponse>(response);
}

export async function acceptFollowRequest(
  userId: number,
): Promise<FollowActionResponse> {
  const response = await authFetch(
    `/api/follow-requests/${userId}/accept`,
    {
      method: "POST",
    },
  );

  return handleResponse<FollowActionResponse>(response);
}

export async function rejectFollowRequest(
  userId: number,
): Promise<FollowActionResponse> {
  const response = await authFetch(`/api/follow-requests/${userId}`, {
    method: "DELETE",
  });

  return handleResponse<FollowActionResponse>(response);
}

export async function followingListRequest(
  userId: number,
): Promise<FollowingsResponse> {
  const response = await authFetch(`/api/users/${userId}/followings`, {
    method: "GET",
  });
  return handleResponse(response);
}

export async function followerListRequest(
  userId: number,
): Promise<FollowersResponse> {
  const response = await authFetch(`/api/users/${userId}/followers`, {
    method: "GET",
  });
  return handleResponse(response);
}

export async function myFollowingListRequest(): Promise<FollowingsResponse> {
  const response = await authFetch(`/api/users/followings`, {
    method: "GET",
  });
  return handleResponse(response);
}

export async function myFollowerListRequest(): Promise<FollowersResponse> {
  const response = await authFetch(`/api/users/followers`, {
    method: "GET",
  });
  return handleResponse(response);
}
