import type { User } from "@/types/profile";
import FollowerFollowingModal from "../FollowerFollowingModal";
import { useState } from "react";
import { followerListRequest, followingListRequest } from "@/api/follow";
import type { FollowerRelation, FollowingRelation } from "@/types/follow";

interface Props {
  p: User;
  postCount: number;
}

export function OwnerFollowBox({ p, postCount }: Props) {
  const [FollowListModalIsOpen, setFollowListModalIsOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [listFollowed, setFollowedList] = useState<
    FollowerRelation[] | FollowingRelation[]
  >([]);
  const [listNotFollowed, setNotFollowedList] = useState<
    FollowerRelation[] | FollowingRelation[]
  >([]);
  const [listMessage, setListMessage] = useState<string | null>(null);

  const getFollowersHandler = async () => {
    try {
      const result = await followerListRequest(p.id);

      if (typeof result.followers === "string") {
        setFollowedList([]);
        setNotFollowedList([]);
        setListMessage("این حساب خصوصی است و فهرست آن قابل مشاهده نیست.");
        return;
      }
      setListMessage(null);
      setFollowedList(result.followers.followersWhichFollowByRequestedUser);
      setNotFollowedList(
        result.followers.followersWhichNotFollowByRequestedUser,
      );
    } catch (error) {
      console.error(error);
    }
  };
  const getFollowingsHandler = async () => {
    console.log("followings");
    try {
      const result = await followingListRequest(p.id);

      if (typeof result.followings === "string") {
        setFollowedList([]);
        setNotFollowedList([]);
        setListMessage("این حساب خصوصی است و فهرست آن قابل مشاهده نیست.");

        return;
      }
      setListMessage(null);
      setFollowedList(result.followings.followingsWhichFollowByRequestedUser);
      setNotFollowedList(
        result.followings.followingsWhichNotFollowByRequestedUser,
      );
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
        listFollowed={listFollowed}
        listNotFollowed={listNotFollowed}
        listMessage={listMessage}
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
