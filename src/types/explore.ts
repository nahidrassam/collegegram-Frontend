
export type ExploreFilter = "all" | "people" | "hashtags";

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

export type ExplorePerson = {
  id: number;
  user_name: string;
  profile: {
    profile_pic: string | null;
    display_name: string | null;
  } | null;
};

export type ExploreHashtag = {
  id: number;
  name: string;
};

export type ExplorePagination = {
  nextCursor: string | null;
  hasMore: boolean;
};

export type ExplorePostsData = {
  posts: ExplorePost[];
  pagination: ExplorePagination;
};

export type ExplorePeopleData = {
  people: ExplorePerson[];
  pagination: ExplorePagination;
};

export type ExploreHashtagsData = {
  hashtags: ExploreHashtag[];
  pagination: ExplorePagination;
};

export type ExploreData =
  | ExplorePostsData
  | ExplorePeopleData
  | ExploreHashtagsData;

export type ExploreResponse = {
  success: boolean;
  data: ExploreData;
};

export type HashtagPostsResponse = {
  success: boolean;
  data: {
    hashtag: ExploreHashtag;
    posts: ExplorePost[];
    pagination: ExplorePagination;
  };
};
