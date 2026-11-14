import { Share2 } from "lucide-react";

export function BlockedProfileBtn() {
  return (
    <div className="flex flex-row space-x-3">
      <button
        className="flex flex-row justify-center items-center space-x-2 w-[80%] h-[36px] border border-[#E6E2DC] rounded-full cursor-pointer"
        onClick={() => ""}
      >
        <span className="text-[13px] font-bold">رفع مسدودی</span>
      </button>

      <button className="littleBtn">
        <Share2 className="w-[22px]" />
      </button>
    </div>
  );
}
