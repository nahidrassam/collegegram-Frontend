import { handleResponse } from "./auth";

const getTocken = function () {
  return document.cookie
    .split("; ")
    .find((item) => item.startsWith("token="))
    ?.split("=")[1];
};


export async function followRequest(userId: number) {
  const response = await fetch(`/api/users/${userId}/follow`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getTocken()}`,
    },
  });


   return handleResponse(response);
}

export async function unfollowRequest(userId: number) {
  const response = await fetch(`/api/users/${userId}/follow`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getTocken()}` },
  });
  return handleResponse(response);
}
