import { X } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";
import type { FollowRelation } from "@/types/follow";
import FollowListItem from "./FollowListItem";
import { followRequest } from "@/api/follow";
import { unblockRequest } from "@/api/block";
import { useEffect, useState } from "react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  requesterId?: number;
  user_name: string;
  title: string;
  listFollowed: FollowRelation[];
  listNotFollowed: FollowRelation[];
  listMessage: string | null;
  ChangeList?: (userId: number) => void;
}

function FollowerFollowingModal({
  open,
  onOpenChange,
  requesterId,
  user_name,
  title,
  listFollowed,
  listNotFollowed,
  listMessage,
  ChangeList,
}: Props) {
  const [unblockedIds, setUnblockedIds] = useState<Set<number>>(
    () => new Set(),
  );

  useEffect(() => {
    if (open) setUnblockedIds(new Set());
  }, [open]);

  const onFollowHandler = async (userId: number) => {
    try {
      const respose = await followRequest(userId);
      if (respose.result.status == "ACCEPTED" && ChangeList) ChangeList(userId);
    } catch (err) {
      console.error(err);
    }
  };
  const onUnblockHandler = async (userId: number) => {
    try {
      await unblockRequest(userId);
      setUnblockedIds((current) => new Set(current).add(userId));
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          dir="rtl"
          className="bg-white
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
          <div className="flex items-center justify-between px-6 py-5 border-b border-white">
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
          <div className="max-h-[60vh] overflow-y-auto px-6 py-3">
            {listMessage ? (
              <div className="flex min-h-32 items-center justify-center text-center text-sm text-[#57534E]">
                {listMessage}
              </div>
            ) : (
              <>
                {listFollowed.map((item, index) => {
                  const user =
                    "follower" in item ? item.follower : item.following;
                  return (
                    <FollowListItem
                      key={`${user.user_name}-${index}`}
                      follower={user}
                      requesterId={requesterId ? requesterId : -1}
                      buttonTitle="دنبال شده"
                      buttonColor="#FFFFFF"
                      isBlockedByRequester={
                        user.isBlockedByRequester &&
                        !unblockedIds.has(user.id ?? -1)
                      }
                      onUnblockHandler={onUnblockHandler}
                    />
                  );
                })}
                {listNotFollowed.map((item, index) => {
                  const user =
                    "follower" in item ? item.follower : item.following;
                  return (
                    <FollowListItem
                      key={`${user.user_name}-${index}`}
                      follower={user}
                      requesterId={requesterId ? requesterId : -1}
                      buttonTitle="دنبال کردن"
                      buttonColor="#D43A0C"
                      onFollowHandler={onFollowHandler}
                      isBlockedByRequester={
                        user.isBlockedByRequester &&
                        !unblockedIds.has(user.id ?? -1)
                      }
                      onUnblockHandler={onUnblockHandler}
                    />
                  );
                })}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
export default FollowerFollowingModal;
