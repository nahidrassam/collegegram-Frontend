import { X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user_name: string;
  title: string;
}

function FollowerFollowingModal({
  open,
  onOpenChange,
  user_name,
  title,
}: Props) {
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          dir="rtl"
          className="
                fixed z-50
                bottom-0 top-auto left-0
                w-full max-w-none
                translate-x-0 translate-y-0
                rounded-t-[28px] rounded-b-none
                p-0
                sm:left-1/2 sm:top-1/2 sm:bottom-auto
                sm:w-[calc(100%-2rem)] sm:max-w-[530px]
                sm:-translate-x-1/2 sm:-translate-y-1/2
                sm:rounded-[28px]
              "
        >
          <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E2DC]">
            <div className="flex flex-col gap-1">
              <DialogTitle className="text-[18px] font-bold">
                {title}
              </DialogTitle>

              <DialogDescription className="text-[14px] text-[#57534E]">
                فهرست @{user_name}
              </DialogDescription>
            </div>

            <DialogClose className="w-12 h-12 rounded-full bg-[#F7F5F2] flex items-center justify-center">
              <X className="w-6 h-6" />
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
export default FollowerFollowingModal;
