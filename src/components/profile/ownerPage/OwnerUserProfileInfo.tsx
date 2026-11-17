import { Pencil, Settings2, Share2, Link } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { DialogTrigger } from "@/components/ui/dialog";
import type { UserProfileInfo } from "@/types/profile";
import { readProfile } from "@/lib/utils";
import { myFollowerListRequest, myFollowingListRequest } from "@/api/follow";
import { useState } from "react";
import FollowerFollowingModal from "../FollowerFollowingModal";

interface Props {
  profile: UserProfileInfo;
}
export function OwnerUserProfielInfo({ profile }: Props) {
  const isMobile = useIsMobile();
  const {
    userName,
    displayName,
    bio,
    picture,
    link,
    followersCount,
    followingsCont,
    postCount,
  } = readProfile(profile);

  const [FollowListModalIsOpen, setFollowListModalIsOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState("");

  const getFollowersHandler = async () => {
    console.log("followers");

    try {
      const followers = await myFollowerListRequest();
      console.log(followers);
    } catch (error) {
      console.error(error);
    }
  };
  const getFollowingsHandler = async () => {
    console.log("followings");

    try {
      const followings = await myFollowingListRequest();
      console.log(followings);
    } catch (error) {
      console.error(error);
    }
  };

  if (isMobile) {
    return (
      <section className="w-full flex flex-col space-y-5 border-b px-8 py-4">
        <div className="flex flex-row items-center justify-between">
          <img
            src={picture ? picture : "/src/assets/unknown-face.jpg"}
            alt="profilpic"
            className="w-[80px] h-[80px] rounded-full"
          />
          <FollowerFollowingModal
            open={FollowListModalIsOpen}
            onOpenChange={setFollowListModalIsOpen}
            user_name={userName}
            title={modalTitle}
          />
          <ul className="profilInfo w-[60%]">
            <li>{postCount} پست</li>
            <li
              onClick={() => {
                console.log("here ");
                setFollowListModalIsOpen(true);
                setModalTitle("دنبال ‌کننده‌ها");
                getFollowersHandler();
              }}
            >
              {followersCount} دنبال کننده
            </li>
            <li
              onClick={() => {
                setFollowListModalIsOpen(true);
                setModalTitle("دنبال شده‌ها");
                getFollowingsHandler();
              }}
            >
              {followingsCont} دنبال شده
            </li>
          </ul>
        </div>

        <div className="flex flex-col space-y-2">
          <h3 className="text-[13px] text-[#57534E]">@{userName}</h3>
          <h1 className="text-[20px] font-bold">
            {displayName ? displayName : userName}
          </h1>
          <p className="text-[14px] text-[#57534E]">
            {bio ? bio : "هنوز بیویی ننوشته ای"}
          </p>
          <div className="flex flex-row items-center gap-1 text-[13px] text-[#D43A0C] font-bold">
            {link ? <Link className="w-[13px]" stroke-width="3" /> : ""}
            <a href="#">{link ? link : ""}</a>
          </div>
        </div>

        <div className="flex flex-row space-x-3">
          <DialogTrigger className="flex flex-row justify-center items-center space-x-2 w-[80%] h-[36px] border border-[#E6E2DC] rounded-full cursor-pointer">
            <Pencil className="w-[15px]" />
            <span className="text-[13px] font-bold">ویرایش پروفایل</span>
          </DialogTrigger>

          <button className="littleBtn">
            <Settings2 className="w-[22px]" />
          </button>

          <button className="littleBtn">
            <Share2 className="w-[22px]" />
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="flex flex-col justify-between bg-white mt-[32px] pb-2 max-w-[698px] w-full h-[200px] border-b ">
      <div className="flex flex-row space-x-10 items-center">
        <img
          src={picture ? picture : "/src/assets/unknown-face.jpg"}
          alt="profilpic"
          className="w-[80px] h-[80px] rounded-full"
        />

        <div className="space-y-2 w-full max-w-[219px]">
          <h3 className="text-[13px] text-[#57534E]">@{userName}</h3>
          <h1 className="text-[20px] font-bold">
            {displayName ? displayName : userName}
          </h1>
          <FollowerFollowingModal
            open={FollowListModalIsOpen}
            onOpenChange={setFollowListModalIsOpen}
            user_name={userName}
            title={modalTitle}
          />
          <ul className="profilInfo">
            <li>{postCount} پست</li>
            <li
              onClick={() => {
                console.log("here ");
                setFollowListModalIsOpen(true);
                setModalTitle("دنبال ‌کننده‌ها");
                getFollowersHandler();
              }}
            >
              {followersCount} دنبال کننده
            </li>
            <li
              onClick={() => {
                setFollowListModalIsOpen(true);
                setModalTitle("دنبال شده‌ها");
                getFollowingsHandler();
              }}
            >
              {followingsCont} دنبال شده
            </li>
          </ul>
          <p className="text-[14px] text-[#57534E]">
            {bio ? bio : "هنوز بیویی ننوشته ای"}
          </p>
          <div className="flex flex-row items-center gap-1 text-[13px] text-[#D43A0C] font-bold">
            {link ? <Link className="w-[13px]" stroke-width="3" /> : ""}
            <a href="#">{link ? link : ""}</a>
          </div>
        </div>
      </div>

      <div className="flex flex-row space-x-3">
        <DialogTrigger className="flex flex-row justify-center items-center space-x-2 w-[80%] h-[36px] border border-[#E6E2DC] rounded-full cursor-pointer">
          <Pencil className="w-[15px]" />
          <span className="text-[13px] font-bold">ویرایش پروفایل</span>
        </DialogTrigger>

        <button className="littleBtn">
          <Settings2 className="w-[22px]" />
        </button>

        <button className="littleBtn">
          <Share2 className="w-[22px]" />
        </button>
      </div>
    </section>
  );
}
