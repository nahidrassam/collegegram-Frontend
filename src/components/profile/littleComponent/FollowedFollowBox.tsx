import type { User } from "@/types/profile";
import FollowerFollowingModal from "../FollowerFollowingModal";
import { useState } from "react";
import { followerListRequest, followingListRequest } from "@/api/follow";
import type { FollowRelation } from "@/types/follow";

interface Props {
  requesterId: number;
  p: User;
  postCount: number;
}

export function FollowedFollowBox({ p, postCount, requesterId }: Props) {
  const [FollowListModalIsOpen, setFollowListModalIsOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");
  const [listFollowed, setFollowedList] = useState<FollowRelation[]>([]);
  const [listNotFollowed, setNotFollowedList] = useState<FollowRelation[]>([]);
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
        console.log("string");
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
      console.log(
        result.followings.followingsWhichFollowByRequestedUser.length,
        result.followings.followingsWhichNotFollowByRequestedUser.length,
      );
    } catch (error) {
      console.error(error);
    }
  };
  const getUserId = (item: FollowRelation) =>
    "follower" in item ? item.follower.id : item.following.id;

  const ChangeList = (userId: number) => {
    const itemToMove = listNotFollowed.find(
      (item) => getUserId(item) === userId,
    );

    if (itemToMove) {
      setNotFollowedList((previous) =>
        previous.filter((item) => getUserId(item) !== userId),
      );

      setFollowedList((previous) => [...previous, itemToMove]);
    }
  };
  return (
    <>
      <FollowerFollowingModal
        open={FollowListModalIsOpen}
        onOpenChange={setFollowListModalIsOpen}
        requesterId={requesterId}
        user_name={p.user_name}
        title={modalTitle}
        listFollowed={listFollowed}
        listNotFollowed={listNotFollowed}
        listMessage={listMessage}
        ChangeList={ChangeList}
      />

      <li>{postCount} پست</li>
      <li
        onClick={() => {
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
