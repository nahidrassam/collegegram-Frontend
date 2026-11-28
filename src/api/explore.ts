
import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type {
  ExploreFilter,
  ExploreResponse,
  ExplorePerson,
  HashtagPostsResponse,
  SearchHistoryType,
  SearchHistoryResponse,
  DeleteSearchHistoryResponse,
  ClearSearchHistoryResponse,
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

export async function saveSearchHistory(
  query: string,
  type: SearchHistoryType,
): Promise<void> {
  const response = await authFetch("/api/explore/history", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, type }),
  });

  await handleResponse(response);
}

export async function getSearchHistory(
  type?: SearchHistoryType,
): Promise<SearchHistoryResponse> {
  const params = new URLSearchParams();

  if (type) {
    params.set("type", type);
  }

  const query = params.toString();
  const response = await authFetch(
    `/api/explore/history${query ? `?${query}` : ""}`,
  );

  return handleResponse<SearchHistoryResponse>(response);
}

export async function deleteSearchHistoryItem(
  id: number,
): Promise<DeleteSearchHistoryResponse> {
  const response = await authFetch(`/api/explore/history/${id}`, {
    method: "DELETE",
  });

  return handleResponse<DeleteSearchHistoryResponse>(response);
}

export async function clearSearchHistory(
  type?: SearchHistoryType,
): Promise<ClearSearchHistoryResponse> {
  const params = new URLSearchParams();

  if (type) {
    params.set("type", type);
  }

  const query = params.toString();
  const response = await authFetch(
    `/api/explore/history${query ? `?${query}` : ""}`,
    {
      method: "DELETE",
    },
  );

  return handleResponse<ClearSearchHistoryResponse>(response);
}

export async function saveRecentProfileVisit(
  userId: number,
): Promise<void> {
  const response = await authFetch(
    `/api/explore/recent-users/${userId}`,
    {
      method: "POST",
    },
  );

  await handleResponse(response);
}

export async function getRecentProfileVisits(): Promise<{
  users: ExplorePerson[];
}> {
  const response = await authFetch("/api/explore/recent-users");

  return handleResponse<{ users: ExplorePerson[] }>(response);
}

export async function deleteRecentProfileVisit(
  userId: number,
): Promise<{ deleted: boolean }> {
  const response = await authFetch(
    `/api/explore/recent-users/${userId}`,
    {
      method: "DELETE",
    },
  );

  return handleResponse<{ deleted: boolean }>(response);
}

export async function clearRecentProfileVisits(): Promise<{
  deletedCount: number;
}> {
  const response = await authFetch("/api/explore/recent-users", {
    method: "DELETE",
  });

  return handleResponse<{ deletedCount: number }>(response);
}
