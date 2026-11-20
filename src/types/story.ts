export type StoryType = "IMAGE" | "VIDEO" | "TEXT";

export interface StoryAuthor {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
}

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

export interface StoryFeedGroup {
  author: StoryAuthor;
  isOwnStory: boolean;
  stories: StoryItem[];
}

// Response envelopes
export interface StoryFeedResponse {
  success: boolean;
  message: string;
  data: StoryFeedGroup[];
}

export interface StoryActionResponse {
  success: boolean;
  message: string;
}
