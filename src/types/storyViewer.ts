export interface StorySlide {
  id: string;
  imageUrl: string;
  alt: string;
  caption?: string;
  isCloseFriends?: boolean;
  ageLabel?: string;
  viewersCount?: number;
  publishedAt?: number;
  likeCount?: number;
  isLiked?: boolean;
}

export interface StoryGroup {
  id: string;
  authorId?: string;
  authorName: string;
  avatarUrl: string;
  ageLabel: string;
  slides: StorySlide[];
  isOwnStory?: boolean;
  viewersCount?: number;
  createdAt?: number;
  updatedAt?: number;
}

export interface StoryViewerProps {
  stories: StoryGroup[];
  initialStoryIndex?: number;
  slideDurationMs?: number;
  onClose: () => void;
}
