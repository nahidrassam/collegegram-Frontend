import type { User } from "@/types/profile";
import FollowerFollowingModal from "../FollowerFollowingModal";
import { useState } from "react";
import { followerListRequest, followingListRequest } from "@/api/follow";

interface Props {
  p: User;
  postCount: number;
}

export function OwnerFollowBox({ p, postCount }: Props) {
  const [FollowListModalIsOpen, setFollowListModalIsOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");

  const getFollowersHandler = async () => {
    console.log("followers");

    try {
      const followers = await followerListRequest(p.id);
      console.log(followers);
    } catch (error) {
      console.error(error);
    }
  };
  const getFollowingsHandler = async () => {
    console.log("followings");

    try {
      const followings = await followingListRequest(p.id);
      console.log(followings);
    } catch (error) {
      console.error(error);
    }
  };
  return (
    <>
      <FollowerFollowingModal
        open={FollowListModalIsOpen}
        onOpenChange={setFollowListModalIsOpen}
        user_name={p.user_name}
        title={modalTitle}
      />

      <li>{postCount} پست</li>
      <li
        onClick={() => {
          console.log("here ");
          setFollowListModalIsOpen(true);
          setModalTitle("دنبال ‌کننده‌ها");
          getFollowersHandler();
        }}
      >
        {p.followersCount} دنبال کننده
      </li>
      <li
        onClick={() => {
          setFollowListModalIsOpen(true);
          setModalTitle("دنبال شده‌ها");
          getFollowingsHandler();
        }}
      >
        {p.followingCount} دنبال شده
      </li>
    </>
  );
}
