import { Share2, Settings2 } from "lucide-react";
import type { User } from "@/types/profile";

interface Props {
    p: User;
    unfollowUser: (user: User) => void;
}

export function PendingProfileBtn({p, unfollowUser}: Props) {
  return (
    <div className="flex flex-row space-x-3">
      <button
        className="flex flex-row justify-center items-center space-x-2 w-[80%] h-[36px] border border-[#E6E2DC] rounded-full cursor-pointer"
        onClick={() => unfollowUser(p)}
      >
        <span className="text-[13px] font-bold">درخواست شد</span>
      </button>

      <button className="littleBtn">
        <Settings2 className="w-[22px]" />
      </button>

      <button className="littleBtn">
        <Share2 className="w-[22px]" />
      </button>
    </div>
  );
}
