export interface HomeFeedMedia {
  id: number;
  image_url: string;
  position: number;
}

export interface HomeFeedHashtag {
  hashtag: {
    id: number;
    name: string;
  };
}

export interface HomeFeedUser {
  id: number;
  user_name: string;
  profile: {
    profile_pic: string | null;
    display_name: string | null;
  } | null;
}

export interface HomeFeedPost {
  id: number;
  caption: string;
  created_at: string;
  likeCount: number;
  isLiked: boolean;
  isSaved: boolean;
  is_close_friends: boolean;
  user: HomeFeedUser;
  media: HomeFeedMedia[];
  hashtags: HomeFeedHashtag[];
}

export interface FeedPagination {
  nextCursor: string | null;
  hasMore: boolean;
}

export interface HomeFeedResponse {
  success: boolean;
  data: {
    posts: HomeFeedPost[];
    pagination: FeedPagination;
  };
}
