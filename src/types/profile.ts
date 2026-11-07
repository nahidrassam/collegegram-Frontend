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

export interface PostsInfo {
  success: boolean;
  message: string;
  data: string[];
  pagination: {
    page: number;
    limit: 10;
  };
}
