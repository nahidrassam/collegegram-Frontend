import type { Area, Point } from "react-easy-crop";
import type { StoryGroup } from "@/types/storyViewer";

export type StoryStep = "media" | "crop" | "details";

export interface StoryCreationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (story: StoryGroup) => void;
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

