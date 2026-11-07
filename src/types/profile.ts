export interface ProfileFields {
  display_name: string | null;
  bio: string | null;
  link: string | null;
  profile_pic: string | null;
}

export interface UserProfileInfo {
  success: boolean;
  message: string;
  profile: {
    userName: string;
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

interface PostDetails {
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
