
export type ExplorePost = {
  id: number;
  caption: string;
  created_at: string;
  user: {
    id: number;
    user_name: string;
    profile: {
      profile_pic: string | null;
      display_name: string | null;
    } | null;
  };
  media: {
    id: number;
    image_url: string;
    position: number;
  }[];
  hashtags: {
    hashtag: {
      id: number;
      name: string;
    };
  }[];
};

export type ExploreResponse = {
  success: boolean;
  data: {
    posts: ExplorePost[];
    pagination: {
      nextCursor: string | null;
      hasMore: boolean;
    };
  };
};
