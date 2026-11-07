import type { UserProfileInfo } from "@/types/profile";

export function readProfile(p: UserProfileInfo) {
  const profileFields = p.profile.rest ?? p.profile.newProfile;

  return {
    user_name: p.profile.userName,
    display_name: profileFields?.display_name ?? "",
    bio: profileFields?.bio ?? "",
    link: profileFields?.link ?? "",
    profile_pic: profileFields?.profile_pic
      ? `http://localhost:3000/${profileFields.profile_pic}`
      : undefined,
  };
}