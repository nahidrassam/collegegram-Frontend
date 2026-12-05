import { Link, Star } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import type { User, ProfileViewMode } from "@/types/profile";

import { OwnerProfileBtn } from "../littleComponent/OwnerProfileBtn";
import { BlockedProfileBtn } from "../littleComponent/BlockedProfileBtn";
import { PendingProfileBtn } from "../littleComponent/PendingProfileBtn";
import { RequestProfileBtn } from "../littleComponent/RequestProfileBtn";
import { UnfollowProfileBtn } from "../littleComponent/unfollowProfileBtn";

import { OwnerFollowBox } from "../littleComponent/OwnerFollowBox";
import { FollowedFollowBox } from "../littleComponent/FollowedFollowBox";
import { PrivateFollowBox } from "../littleComponent/PrivateFollowBox";
import FollowManagementModal from "../FollowManagementModal";
import { useEffect, useState } from "react";
import { toAbsoluteUrl } from "@/lib/feed";
import unknownFace from "@/assets/unknown-face.jpg";

interface Props {
  requesterId: number;
  p: User;
  postCount: number;
  mode: ProfileViewMode;
  followUser: (user: User) => void;
  unfollowUser: (user: User) => void;
  onProfileRefresh: () => Promise<void>;
}
export function UserProfielInfo({
  requesterId,
  p,
  postCount,
  mode,
  followUser,
  unfollowUser,
  onProfileRefresh,
}: Props) {
  const [FollowManagementIsOpen, setFollowManagementIsOpen] = useState(false);
  const [onlyBlock, setOnlyBlock] = useState(false);
  const [isCloseFriend, setIsCloseFriend] = useState(p.closeFriendStatus);

  useEffect(() => {
    setIsCloseFriend(p.closeFriendStatus);
  }, [p.closeFriendStatus]);

  const closeFriendBadge =
    isCloseFriend && mode !== "blocked" ? (
      <span className="inline-flex w-fit shrink-0 items-center gap-1 rounded-full bg-[#E7F6EF] px-3 py-1 text-[13px] font-bold text-[#16834A]">
        <Star aria-hidden="true" className="size-4" />
        جمع صمیمی
      </span>
    ) : null;
  const renderProfileButtons = () => {
    switch (mode) {
      case "owner":
        return <OwnerProfileBtn />;
      case "public":
      case "locked":
        return (
          <RequestProfileBtn
            p={p}
            followUser={followUser}
            setFollowManagementIsOpen={setFollowManagementIsOpen}
            setOnlyBlock={setOnlyBlock}
          />
        );
      case "requested":
        return <PendingProfileBtn p={p} unfollowUser={unfollowUser} />;
      case "following":
        return (
          <UnfollowProfileBtn
            p={p}
            unfollowUser={unfollowUser}
            setFollowManagementIsOpen={setFollowManagementIsOpen}
          />
        );
      case "blocked":
        return (
          <BlockedProfileBtn user={p} onProfileRefresh={onProfileRefresh} />
        );
    }
  };

  const renderFollowBox = () => {
    switch (mode) {
      case "owner":
        return <OwnerFollowBox p={p} postCount={postCount} />;
      case "public":
      case "following":
        return (
          <FollowedFollowBox
            p={p}
            postCount={postCount}
            requesterId={requesterId}
          />
        );
      case "locked":
      case "requested":
      case "blocked":
        return <PrivateFollowBox p={p} postCount={postCount} />;
    }
  };

  const isMobile = useIsMobile();
  if (isMobile) {
    return (
      <section className="w-full flex flex-col space-y-5 border-b px-8 py-4">
        <div className="flex flex-row items-center justify-between">
          <img
            src={
              toAbsoluteUrl(p.profile?.profile_pic) ??
              unknownFace
            }
            alt="profilpic"
            className="w-[80px] h-[80px] rounded-full"
          />
          <ul className="profilInfo w-[60%]">{renderFollowBox()}</ul>
        </div>

        <div className="flex flex-col space-y-2">
          <h3 className="text-[13px] text-[#57534E]">@{p.user_name}</h3>
          <h1 className="flex flex-col items-start gap-2 text-[20px] font-bold">
            {p.profile?.display_name ? p.profile?.display_name : p.user_name}
            {closeFriendBadge}
          </h1>
          <p className="text-[14px] text-[#57534E]">
            {p.profile?.bio ? p.profile?.bio : "هنوز بیویی نوشته نشده"}
          </p>
          <div className="flex flex-row items-center gap-1 text-[13px] text-[#D43A0C] font-bold">
            {p.profile?.link ? (
              <Link className="w-[13px]" stroke-width="3" />
            ) : (
              ""
            )}
            <a href="#">{p.profile?.link ? p.profile.link : ""}</a>
          </div>
        </div>
        <FollowManagementModal
          open={FollowManagementIsOpen}
          onOpenChange={setFollowManagementIsOpen}
          user={p}
          isCloseFriend={isCloseFriend}
          onCloseFriendStatusChange={setIsCloseFriend}
          onProfileRefresh={onProfileRefresh}
          onlyBlock={onlyBlock}
        />
        {renderProfileButtons()}
      </section>
    );
  }

  return (
    <section
      className="mt-[32px] flex h-auto min-h-[200px] w-full max-w-[698px] flex-col gap-5 border-b bg-white pb-5"
      dir="rtl"
    >
      <div className="flex min-w-0 items-start gap-6">
        <img
          src={
            toAbsoluteUrl(p.profile?.profile_pic) ??
            unknownFace
          }
          alt="profilpic"
          className="w-[80px] h-[80px] rounded-full"
        />

        <div className="min-w-0 flex-1 space-y-2">
          <h3 className="text-[13px] text-[#57534E]">@{p.user_name}</h3>
          <h1 className="flex flex-col items-start gap-2 text-[20px] font-bold">
            {p.profile?.display_name ? p.profile?.display_name : p.user_name}
            {closeFriendBadge}
          </h1>
          <ul className="profilInfo">{renderFollowBox()}</ul>
          <p className="text-[14px] text-[#57534E]">
            {p.profile?.bio ? p.profile?.bio : "هنوز بیویی ننوشته ای"}
          </p>
          <div className="flex flex-row items-center gap-1 text-[13px] text-[#D43A0C] font-bold">
            {p.profile?.link ? (
              <Link className="w-[13px]" stroke-width="3" />
            ) : (
              ""
            )}
            <a href="#">{p.profile?.link ? p.profile.link : ""}</a>
          </div>
        </div>
      </div>

      <div className="w-full">{renderProfileButtons()}</div>
      <FollowManagementModal
        open={FollowManagementIsOpen}
        onOpenChange={setFollowManagementIsOpen}
        user={p}
        isCloseFriend={isCloseFriend}
        onCloseFriendStatusChange={setIsCloseFriend}
        onProfileRefresh={onProfileRefresh}
        onlyBlock={onlyBlock}
      />
    </section>
  );
}
