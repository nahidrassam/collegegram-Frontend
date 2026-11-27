export interface PostDetailMedia {
  id: number;
  post_id: number;
  image_url: string;
  position: number;
}

export interface PostDetailHashtag {
  post_id: number;
  hashtag_id: number;
  hashtag: {
    id: number;
    name: string;
  };
}

export interface PostAuthor {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
}

export interface PostDetail {
  id: number;
  user_id: number;
  caption: string;
  is_close_friends: boolean;
  comments_disabled: boolean;
  created_at: string;
  updated_at: string;
  media: PostDetailMedia[];
  hashtags: PostDetailHashtag[];
  author: PostAuthor;
  likeCount: number;
  isLiked: boolean;
  isSaved: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface CommentAuthor {
  id: number;
  user_name: string;
  display_name: string | null;
  profile_pic: string | null;
}

export interface PostComment {
  id: number;
  content: string;
  created_at: string;
  author: CommentAuthor;
  replyCount: number;
  likeCount: number;
  isLiked: boolean;
}

export interface CreatedComment extends Omit<PostComment, "replyCount"> {
  totalCount: number;
}

export interface CommentListData {
  comments: PostComment[];
  totalCount: number;
  page: number;
  limit: number;
}

export interface CommentRepliesData {
  replies: PostComment[];
  totalCount: number;
}

export interface CreatedReply extends Omit<PostComment, "replyCount"> {
  replyCount: number;
}

export interface CommentLikeState {
  likeCount: number;
  isLiked: boolean;
}
