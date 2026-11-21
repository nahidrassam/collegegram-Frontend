import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type {
  StoryActionResponse,
  StoryFeedResponse,
  StoryItem,
} from "@/types/story";
export type { StoryFeedGroup } from "@/types/story";

interface StoryItemResponse {
  success: boolean;
  message: string;
  data: StoryItem;
}

export async function createStory(data: {
  media: File;
  text?: string;
  isCloseFriends?: boolean;
}): Promise<StoryItem> {
  const formData = new FormData();
  formData.append("type", "IMAGE");
  formData.append("media", data.media);
  if (data.text) formData.append("text", data.text);
  formData.append("isCloseFriends", String(data.isCloseFriends ?? false));

  const response = await authFetch("/api/stories", {
    method: "POST",
    body: formData,
  });

  const result = await handleResponse<StoryItemResponse>(response);
  return result.data;
}

export async function getStoryFeed(): Promise<StoryFeedResponse["data"]> {
  const response = await authFetch("/api/stories/feed", { method: "GET" });
  const result = await handleResponse<StoryFeedResponse>(response);
  return result.data;
}

export async function recordStoryView(
  storyId: number,
): Promise<StoryActionResponse> {
  const response = await authFetch(`/api/stories/${storyId}/view`, {
    method: "POST",
  });
  return handleResponse<StoryActionResponse>(response);
}

/**
 * رسانه و پروفایل در دیتابیس گاهی با «/» اول و گاهی بدون آن ذخیره می‌شوند
 * (مثل uploads/profiles/… یا /uploads/stories/…). این تابع هر دو حالت را
 * به یک URL قابل استفاده تبدیل می‌کند.
 */
export function storyUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return url.startsWith("/") ? url : `/${url}`;
}
