import { blockRequest } from "@/api/block";
import { closeFriendRequest, uncloseFriendRequest } from "@/api/closeFriend";
import { unfollowRequest } from "@/api/follow";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog";
import type { User } from "@/types/profile";

import { Star, UserRound, Shield, X } from "lucide-react";
import { useState } from "react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User;
  isCloseFriend: boolean;
  onCloseFriendStatusChange: (isCloseFriend: boolean) => void;
  onProfileRefresh: () => Promise<void>;
  onlyBlock?: boolean;
}

function FollowManagementModal({
  open,
  onOpenChange,
  user,
  isCloseFriend,
  onCloseFriendStatusChange,
  onProfileRefresh,
  onlyBlock,
}: Props) {
  const [isBlockConfirmOpen, setIsBlockConfirmOpen] = useState(false);
  const [isUpdatingCloseFriend, setIsUpdatingCloseFriend] = useState(false);

  const closeFriendHandler = async () => {
    if (isUpdatingCloseFriend) return;

    const previousStatus = isCloseFriend;
    const nextStatus = !previousStatus;
    onCloseFriendStatusChange(nextStatus);
    setIsUpdatingCloseFriend(true);

    try {
      if (nextStatus) await closeFriendRequest(user.id);
      else await uncloseFriendRequest(user.id);
      onOpenChange(false);
      try {
        await onProfileRefresh();
      } catch (refreshError) {
        console.error(refreshError);
      }
    } catch (error) {
      onCloseFriendStatusChange(previousStatus);
      console.error(error);
    } finally {
      setIsUpdatingCloseFriend(false);
    }
  };

  const UnfollowHandler = async () => {
    try {
      await unfollowRequest(user.id);
      onProfileRefresh();
      onOpenChange(false);
    } catch (error) {
      console.error(error);
    }
  };

  const blockHandler = async () => {
    try {
      await blockRequest(user.id);
      setIsBlockConfirmOpen(false);
      onOpenChange(false);
      await onProfileRefresh();
    } catch (error) {
      console.error(error);
    }
  };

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
          {isBlockConfirmOpen ? (
            <>
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E2DC]">
                <div className="flex flex-col gap-1">
                  <DialogTitle className="text-[18px] font-bold">
                    مسدود کردن حساب
                  </DialogTitle>

                  <DialogDescription className="text-[14px] text-[#57534E]">
                    @{user.user_name}
                  </DialogDescription>
                </div>

                <DialogClose className="w-12 h-12 rounded-full bg-[#F7F5F2] flex items-center justify-center">
                  <X className="w-6 h-6" />
                </DialogClose>
              </div>

              <div className="flex flex-col gap-6 px-6 py-5">
                <p className="text-[14px] leading-6 text-[#57534E]">
                  اگر این حساب را مسدود کنی، پست‌ها و استوری‌هایش برای هیچ‌کدام
                  از شما دیده نمی‌شود. هر زمان بخواهی می‌توانی رفع مسدودی کنی.
                </p>

                <div className="flex gap-3">
                  <button
                    onClick={blockHandler}
                    className="flex-1 rounded-full bg-[#D92318] px-4 py-3 text-sm font-bold text-white"
                  >
                    مسدود کردن
                  </button>

                  <button
                    onClick={() => setIsBlockConfirmOpen(false)}
                    className="flex-1 rounded-full border border-[#E6E2DC] px-4 py-3 text-sm font-bold"
                  >
                    انصراف
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between px-6 py-5 border-b border-[#E6E2DC]">
                <div className="flex flex-col gap-1">
                  <DialogTitle className="text-[18px] font-bold">
                    مدیریت دنبال کردن
                  </DialogTitle>

                  <DialogDescription className="text-[14px] text-[#57534E]">
                    گزینه‌های @{user.user_name}
                  </DialogDescription>
                </div>

                <DialogClose className="w-12 h-12 rounded-full bg-[#F7F5F2] flex items-center justify-center">
                  <X className="w-6 h-6" />
                </DialogClose>
              </div>

              <div className="flex flex-col px-6 py-3">
                {!onlyBlock && (
                  <>
                    <button
                      onClick={closeFriendHandler}
                      disabled={isUpdatingCloseFriend}
                      className="flex items-center gap-3 py-5 text-[16px] font-medium"
                    >
                      <Star className="w-6 h-6 text-[#57534E]" />
                      {!isCloseFriend ? (
                        <span>افزودن به جمع صمیمی</span>
                      ) : (
                        <span>حذف از جمع صمیمی</span>
                      )}
                    </button>

                    <button
                      onClick={UnfollowHandler}
                      className="flex items-center gap-3 py-5 text-[16px] font-medium"
                    >
                      <UserRound className="w-6 h-6 text-[#292524]" />
                      <span>لغو دنبال کردن</span>
                    </button>
                  </>
                )}
                <button
                  onClick={() => setIsBlockConfirmOpen(true)}
                  className="flex items-center gap-3 py-5 text-[16px] font-medium text-[#D92318]"
                >
                  <Shield className="w-6 h-6" />
                  <span>مسدود کردن</span>
                </button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default FollowManagementModal;
