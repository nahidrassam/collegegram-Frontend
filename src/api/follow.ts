import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";



export async function followRequest(userId: number) {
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
