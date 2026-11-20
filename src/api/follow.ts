import type {
  FollowersResponse,
  FollowingsResponse,
  FollowResponse,
} from "@/types/follow";
import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";

export async function followRequest(userId: number): Promise<FollowResponse> {
  const response = await authFetch(`/api/users/${userId}/follow`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return handleResponse(response);
}

export async function unfollowRequest(userId: number) {
  const response = await authFetch(`/api/users/${userId}/follow`, {
    method: "DELETE",
  });
  return handleResponse(response);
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
