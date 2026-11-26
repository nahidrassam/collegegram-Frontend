import type {
  PostDetailHashtag,
  PostDetailMedia,
} from "./postDetail";

export type EditPostStep = "media" | "size" | "description";

export interface EditablePost {
  id: number;
  caption: string;
  is_close_friends: boolean;
  comments_disabled: boolean;
  media: PostDetailMedia[];
  hashtags: PostDetailHashtag[];
}

export interface UpdatedPost extends EditablePost {
  user_id: number;
  created_at: string;
  updated_at: string;
}

export interface UpdatePostResponse {
  success: boolean;
  message: string;
  data: UpdatedPost;
}

export interface EditPostModalProps {
  isOpen: boolean;
  postId: number;
  onClose: () => void;
  onPostUpdated?: (post: UpdatedPost) => void;
}
