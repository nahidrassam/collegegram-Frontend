import { authFetch } from "./authFetch";
import { handleResponse } from "./auth";
import type {
  ExploreFilter,
  ExploreResponse,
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