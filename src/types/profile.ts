export interface UserProfileInfo {
    user_name: string;
    display_name?: string;
    bio?: string;
    link?: string;
    profile_pic?: string;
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
  profileInfo: UserProfileInfo;
}