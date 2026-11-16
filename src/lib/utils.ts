export { cn } from "cn";
import type { UserProfileInfo } from "@/types/profile";

export function readProfile(p: UserProfileInfo) {
  const hasProfileTable = p.profile.rest ?? p.profile.newProfile;
  return {
    userName: p.profile.userName,
    displayName: hasProfileTable?.display_name ?? "",
    bio: hasProfileTable?.bio ?? "",
    link: hasProfileTable?.link ?? "",
    picture: hasProfileTable?.profile_pic ? `/${hasProfileTable.profile_pic}` : undefined,
    postCount: p.profile.postCount,
    followersCount: p.profile.followerCount,
    followingsCont: p.profile.followingCount,
  };
}
