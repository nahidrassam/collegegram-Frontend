import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type { HomeFeedResponse } from "../types/homefeed";

export const HOME_FEED_DEFAULT_LIMIT = 10;

export async function getHomeFeed(
  cursor?: string,
  limit: number = HOME_FEED_DEFAULT_LIMIT,
): Promise<HomeFeedResponse> {
  const params = new URLSearchParams({ limit: String(limit) });
  if (cursor) params.set("cursor", cursor);

  const response = await authFetch(`/api/homefeed?${params.toString()}`, {
    method: "GET",
  });

  return handleResponse<HomeFeedResponse>(response);
}
