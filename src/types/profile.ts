export interface ProfileFields {
  id?: number;
  client_id?: number;
  display_name: string | null;
  bio: string | null;
  link: string | null;
  profile_pic: string | null;
}

export interface UserProfileInfo {
  success: boolean;
  message: string;
  profile: {
    id: number;
    userName: string;
    postCount: number;
    followerCount: number;
    followingCount: number;
    isPrivate: boolean;
    rest?: ProfileFields;
    newProfile?: ProfileFields;
  };
}

export interface UpdateProfileRequest {
  display_name: string;
  bio: string;
  link: string;
  profile_pic?: File;
}

export interface UpdateProfileResponse {
  success: boolean;
  message: string;
  profileInfo: ProfileFields;
}

interface MediaInfo {
  id: number;
  post_id: number;
  image_url: string;
  position: number;
}

interface Hashtags {
  post_id: number;
  hashtag_id: number;
  hashtag: {
    id: number;
    name: string;
  };
}

export interface PostDetails {
  id: number;
  user_id: number;
  caption: string;
  is_close_friends: boolean;
  comments_disabled: boolean;
  created_at: string;
  updated_at: string;
  media: MediaInfo[];
  hashtags: Hashtags[];
}

export interface PostsInfo {
  success: boolean;
  message: string;
  data: PostDetails[];
  pagination: {
    page: number;
    limit: number;
  };
}

export interface SavedPostDetails extends PostDetails {
  likeCount: number;
  isLiked: boolean;
  isSaved: boolean;
  saved_at: string;
  user: {
    id: number;
    user_name: string;
    profile: {
      display_name: string | null;
      profile_pic: string | null;
    } | null;
  };
}

export interface SavedPostsResponse {
  success: boolean;
  message: string;
  data: {
    posts: SavedPostDetails[];
    totalCount: number;
  };
  pagination: {
    page: number;
    limit: number;
  };
}

export interface User {
  id: number;
  user_name: string;
  isPrivate: boolean;
  followStatus: FollowStatus | null;
  postsCount: number;
  isBlocked: boolean;
  profile: ProfileFields | null;
  followersCount: number;
  followingCount: number;
  closeFriendStatus: boolean;
}

export interface GetUserProfileResponse {
  success: boolean;
  message: string;
  user: User;
  posts: PostDetails[];
}

export type ProfileViewMode =
  | "owner"
  | "public"
  | "locked"
  | "requested"
  | "blocked"
  | "following";

export type FollowStatus = "PENDING" | "ACCEPTED";
