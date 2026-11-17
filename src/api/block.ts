import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";

export async function blockRequest(userId: number) {
  const response = await authFetch(`/api/block/${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  return handleResponse(response);
}

export async function unblockRequest(userId: number) {
  const response = await authFetch(`/api/block/${userId}`, {
    method: "DELETE",
  });
  return handleResponse(response);
}
