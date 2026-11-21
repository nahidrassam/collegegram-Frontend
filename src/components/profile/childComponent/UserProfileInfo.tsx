import { Link } from "lucide-react";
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
import { useState } from "react";
import { toAbsoluteUrl } from "@/lib/feed";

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
              "/src/assets/unknown-face.jpg"
            }
            alt="profilpic"
            className="w-[80px] h-[80px] rounded-full"
          />
          <ul className="profilInfo w-[60%]">{renderFollowBox()}</ul>
        </div>

        <div className="flex flex-col space-y-2">
          <h3 className="text-[13px] text-[#57534E]">@{p.user_name}</h3>
          <h1 className="text-[20px] font-bold">
            {p.profile?.display_name ? p.profile?.display_name : p.user_name}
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
          isCloseFriend={p.closeFriendStatus}
          onProfileRefresh={onProfileRefresh}
          onlyBlock={onlyBlock}
        />
        {renderProfileButtons()}
      </section>
    );
  }

  return (
    <section className="flex flex-col justify-between bg-white mt-[32px] pb-2 max-w-[698px] w-full h-[200px] border-b ">
      <div className="flex flex-row space-x-10 items-center">
        <img
          src={
            toAbsoluteUrl(p.profile?.profile_pic) ??
            "/src/assets/unknown-face.jpg"
          }
          alt="profilpic"
          className="w-[80px] h-[80px] rounded-full"
        />

        <div className="space-y-2 w-full max-w-[219px]">
          <h3 className="text-[13px] text-[#57534E]">@{p.user_name}</h3>
          <h1 className="text-[20px] font-bold">
            {p.profile?.display_name ? p.profile?.display_name : p.user_name}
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

      {renderProfileButtons()}
      <FollowManagementModal
        open={FollowManagementIsOpen}
        onOpenChange={setFollowManagementIsOpen}
        user={p}
        isCloseFriend={p.closeFriendStatus}
        onProfileRefresh={onProfileRefresh}
        onlyBlock={onlyBlock}
      />
    </section>
  );
}
