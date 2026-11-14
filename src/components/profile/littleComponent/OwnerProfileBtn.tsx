import { DialogTrigger } from "@/components/ui/dialog";
import { Pencil, Settings2, Share2 } from "lucide-react";

export function OwnerProfileBtn() {
  return (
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
  );
}
