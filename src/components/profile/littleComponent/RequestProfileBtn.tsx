import type { User } from "@/types/profile";
import { Share2, Settings2 } from "lucide-react";
interface Props {
  p: User;
  followUser: (user: User) => void;
  setFollowManagementIsOpen: (open: boolean) => void;
  setOnlyBlock: (open: boolean) => void;
}

export function RequestProfileBtn({
  p,
  followUser,
  setFollowManagementIsOpen,
  setOnlyBlock,
}: Props) {
  return (
    <div className="flex flex-row space-x-3">
      <button
        className="flex flex-row justify-center items-center space-x-2 w-[80%] h-[36px] bg-[#D43A0C] rounded-full cursor-pointer"
        onClick={() => followUser(p)}
      >
        <span className="text-[13px] text-white font-bold">دنبال کردن</span>
      </button>

      <button
        className="littleBtn"
        onClick={() => {
          setFollowManagementIsOpen(true);
          setOnlyBlock(true);
        }}
      >
        <Settings2 className="w-[22px]" />
      </button>

      <button className="littleBtn">
        <Share2 className="w-[22px]" />
      </button>
    </div>
  );
}
