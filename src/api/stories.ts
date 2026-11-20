import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type { StoryActionResponse, StoryFeedResponse } from "../types/story";

/**
 * رسانه و پروفایل در دیتابیس گاهی با «/» اول و گاهی بدون آن ذخیره می‌شوند
 * (مثل uploads/profiles/… یا /uploads/stories/…). این تابع هر دو حالت را
 * به یک URL قابل استفاده تبدیل می‌کند.
 */
export function storyUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return url.startsWith("/") ? url : `/${url}`;
}

export async function getStoryFeed(): Promise<StoryFeedResponse> {
  const response = await authFetch("/api/stories/feed", { method: "GET" });
  return handleResponse<StoryFeedResponse>(response);
}

export async function recordStoryView(
  storyId: number,
): Promise<StoryActionResponse> {
  const response = await authFetch(`/api/stories/${storyId}/view`, {
    method: "POST",
  });
  return handleResponse<StoryActionResponse>(response);
}
