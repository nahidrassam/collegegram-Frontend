import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";

export async function closeFriendRequest(userId: number) {
  const response = await authFetch(`/api/close-friends/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return handleResponse(response);
}

export async function uncloseFriendRequest(userId: number) {
  const response = await authFetch(`/api/close-friends/${userId}`, {
    method: "DELETE",
  });
  return handleResponse(response);
}
