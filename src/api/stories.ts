import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";
import type {
  StoryActionResponse,
  StoryFeedResponse,
  StoryItem,
  StoryLikeResponse,
  StoryLikeState,
  StoryLikersData,
  StoryLikersResponse,
} from "@/types/story";
export type { StoryFeedGroup } from "@/types/story";

interface StoryItemResponse {
  success: boolean;
  message: string;
  data: StoryItem;
}

export interface StoryReplyResponse {
  success: boolean;
  message: string;
  data: {
    conversationId: number;
    message: {
      id: number;
      type: "STORY_REPLY";
      text: string;
      storyId: number;
      sentAt: string;
      isSent: boolean;
      isSeen: boolean;
    };
    story: StoryItem & { author: import("@/types/story").StoryAuthor };
  };
}

export async function replyToStory(
  storyId: number,
  text: string,
): Promise<StoryReplyResponse["data"]> {
  const response = await authFetch(`/api/stories/${storyId}/reply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  const result = await handleResponse<StoryReplyResponse>(response);
  return result.data;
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

export async function likeStory(storyId: number): Promise<StoryLikeState> {
  const response = await authFetch(`/api/stories/${storyId}/like`, {
    method: "PUT",
  });
  const result = await handleResponse<StoryLikeResponse>(response);
  return result.data;
}

export async function unlikeStory(storyId: number): Promise<StoryLikeState> {
  const response = await authFetch(`/api/stories/${storyId}/like`, {
    method: "DELETE",
  });
  const result = await handleResponse<StoryLikeResponse>(response);
  return result.data;
}

export async function getStoryLikeStatus(
  storyId: number,
): Promise<StoryLikeState> {
  const response = await authFetch(`/api/stories/${storyId}/like`, {
    method: "GET",
  });
  const result = await handleResponse<StoryLikeResponse>(response);
  return result.data;
}

export async function getStoryLikers(
  storyId: number,
  page = 1,
  limit = 20,
): Promise<StoryLikersData> {
  const response = await authFetch(
    `/api/stories/${storyId}/likes?page=${page}&limit=${limit}`,
    { method: "GET" },
  );
  const result = await handleResponse<StoryLikersResponse>(response);
  return result.data;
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
