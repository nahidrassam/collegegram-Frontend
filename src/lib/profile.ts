import type { UserProfileInfo , User , ProfileViewMode} from "@/types/profile";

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
    isPrivate: p.profile.isPrivate
  };
}


export function getProfileViewMode(
  user: User,
  currentUserName?: string
): ProfileViewMode {
  if (currentUserName && user.user_name === currentUserName) return "owner";
  if (user.isBlocked) return "blocked";
  if (user.followStatus === "ACCEPTED") return "following";
  if (user.followStatus === "PENDING") return "requested";
  if (user.isPrivate) return "locked";
  return "public";
}
