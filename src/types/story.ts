import type { Area, Point } from "react-easy-crop";

export type StoryStep = "media" | "crop" | "details";

export interface StoryCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: () => void;
}

export interface StoryCropStepProps {
  imageUrl: string;
  crop: Point;
  onCropChange: (crop: Point) => void;
  onCropComplete: (croppedAreaPixels: Area) => void;
}

export interface StoryMediaStepProps {
  selectedFile: File | null;
  onSelectFile: (file: File) => void;
}

export interface StoryDetailsStepProps {
  imageUrl: string;
  caption: string;
  onCaptionChange: (caption: string) => void;
  isCloseFriends: boolean;
  onCloseFriendsChange: (enabled: boolean) => void;
}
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
