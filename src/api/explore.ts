import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type {
  ExploreFilter,
  ExploreResponse,
  HashtagPostsResponse,
} from "@/types/explore";

export async function getExplore(
  limit: number = 9,
  cursor?: string,
  search?: string,
  filter: ExploreFilter = "all",
): Promise<ExploreResponse> {
  const params = new URLSearchParams({
    limit: String(limit),
    filter,
  });

  if (cursor) {
    params.set("cursor", cursor);
  }

  if (search) {
    params.set("search", search);
  }

  const response = await authFetch(
    `/api/explore?${params.toString()}`,
  );

  return handleResponse<ExploreResponse>(response);
}

export async function getHashtagPosts(
  hashtagId: number,
  limit: number = 9,
  cursor?: string,
): Promise<HashtagPostsResponse> {
  const params = new URLSearchParams({
    limit: String(limit),
  });

  if (cursor) {
    params.set("cursor", cursor);
  }

  const response = await authFetch(
    `/api/explore/hashtags/${hashtagId}/posts?${params.toString()}`,
  );

  return handleResponse<HashtagPostsResponse>(response);
}