import { handleResponse } from "./auth";
import { authFetch } from "./authFetch";

export type StoryType = "IMAGE" | "VIDEO" | "TEXT";

export interface StoryItem {
  id: number;
  type: StoryType;
  mediaUrl: string | null;
  text: string | null;
  isCloseFriends: boolean;
  createdAt: string;
  expiresAt: string;
  viewersCount: number;
  isViewed: boolean;
}

export interface StoryAuthor {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
}

export interface StoryFeedGroup {
  author: StoryAuthor;
  isOwnStory: boolean;
  stories: StoryItem[];
}

interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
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

  const result = await handleResponse<ApiEnvelope<StoryItem>>(response);
  return result.data;
}

export async function getStoryFeed(): Promise<StoryFeedGroup[]> {
  const response = await authFetch("/api/stories/feed");
  const result = await handleResponse<ApiEnvelope<StoryFeedGroup[]>>(response);
  return result.data;
}

export async function recordStoryView(storyId: number): Promise<void> {
  const response = await authFetch(`/api/stories/${storyId}/view`, {
    method: "POST",
  });
  await handleResponse<{ success: boolean; message: string }>(response);
}
