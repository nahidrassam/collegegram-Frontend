
import { useEffect, useState } from "react";

import { UserProfielInfo } from "./childComponent/UserProfileInfo";
import { PostContainer } from "./childComponent/PostContainer";
import type { GetUserProfileResponse, User } from "@/types/profile";
import { getUserProfileResponse, userProfileInfo } from "@/api/profile";
import { saveRecentProfileVisit } from "@/api/explore";
import { getProfileViewMode } from "@/lib/profile";
import { useParams } from "react-router";
import { followRequest, unfollowRequest } from "@/api/follow";

export function ViewOtherProfile() {
  const { username } = useParams();

  const [info, setInfo] = useState<GetUserProfileResponse | null>(null);
  const [currentUserName, setCurrentUserName] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [requesterId, setRequesterId] = useState<number | null>(null);

  useEffect(() => {
    if (!username) return;

    let ignore = false;

    setLoading(true);
    setError(null);

    Promise.all([getUserProfileResponse(username), userProfileInfo()])
      .then(([profileData, me]) => {
        if (ignore) return;

        setInfo(profileData);
        setCurrentUserName(me.profile.userName);
        setRequesterId(me.profile.id);

        if (me.profile.id !== profileData.user.id) {
          saveRecentProfileVisit(profileData.user.id).catch((err) => {
            console.error("Failed to save recent profile visit:", err);
          });
        }
      })
      .catch((err: Error) => {
        if (!ignore) setError(err.message);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [username]);

  if (loading) return <p className="p-8">در حال بارگذاری...</p>;
  if (error) return <p className="p-8 text-red-600">{error}</p>;
  if (!info) return null;
  if (requesterId === null) return null;

  const followUser = async function (user: User) {
    try {
      await followRequest(user.id);
      if (username) setInfo(await getUserProfileResponse(username));
    } catch (err) {
      console.error(err);
    }
  };

  const unfollowUser = async function (user: User) {
    try {
      await unfollowRequest(user.id);
      if (username) setInfo(await getUserProfileResponse(username));
    } catch (err) {
      console.error(err);
    }
  };

  const refreshProfile = async () => {
    if (!username) return;
    setInfo(await getUserProfileResponse(username));
  };

  const mode = getProfileViewMode(info.user, currentUserName);

  return (
    <div className="relative w-full flex flex-1 flex-col">
      <UserProfielInfo
        requesterId={requesterId}
        p={info.user}
        postCount={info.user.postsCount}
        mode={mode}
        followUser={followUser}
        unfollowUser={unfollowUser}
        onProfileRefresh={refreshProfile}
      />
      <PostContainer posts={info.posts} mode={mode} />
    </div>
  );
}
