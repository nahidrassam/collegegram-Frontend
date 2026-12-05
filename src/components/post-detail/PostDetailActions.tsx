import { Bookmark, Heart, MessageCircle, Send } from "lucide-react";
import { formatCount } from "@/lib/feed";

interface Props {
  likeCount: number;
  isLiked: boolean;
  commentCount: number;
  isSaved: boolean;
  isCloseFriends: boolean;
  isLiking?: boolean;
  isSaving?: boolean;
  onToggleLike?: () => void;
  onToggleSave?: () => void;
  onOpenComments?: () => void;
  onOpenShare?: () => void;
}

export function PostDetailActions({
  likeCount,
  isLiked,
  commentCount,
  isSaved,
  isCloseFriends,
  isLiking = false,
  isSaving = false,
  onToggleLike,
  onToggleSave,
  onOpenComments,
  onOpenShare,
}: Props) {
  return (
    <div
      className="flex h-[58px] shrink-0 items-center gap-4 border-y border-[#EBE2DA] px-4"
      dir="rtl"
    >
      <button
        type="button"
        onClick={onToggleLike}
        disabled={!onToggleLike || isLiking}
        aria-label={isLiked ? "حذف لایک" : "لایک"}
        aria-pressed={isLiked}
        className="inline-flex items-center gap-1 disabled:cursor-wait"
      >
        <Heart
          aria-hidden="true"
          className={`size-6 ${
            isLiked ? "fill-[#D43A0C] text-[#D43A0C]" : "text-[#1F1A17]"
          }`}
        />
        <span className="text-xs">{formatCount(likeCount)}</span>
      </button>

      <button
        type="button"
        onClick={onOpenComments}
        disabled={!onOpenComments}
        aria-label="دیدگاه‌ها"
        className="inline-flex items-center gap-1 disabled:cursor-default"
      >
        <MessageCircle aria-hidden="true" className="size-6" />
        <span className="text-xs">{formatCount(commentCount)}</span>
      </button>

      <button
        type="button"
        onClick={onOpenShare}
        disabled={isCloseFriends || !onOpenShare}
        aria-label="اشتراک‌گذاری"
        title={
          isCloseFriends ? "پست‌های کلوز فرند قابل ارسال نیستند" : undefined
        }
        className="inline-flex items-center text-[#1F1A17] disabled:cursor-not-allowed disabled:text-[#A8A29E]"
      >
        <Send aria-hidden="true" className="size-6" />
      </button>

      <button
        type="button"
        onClick={onToggleSave}
        disabled={!onToggleSave || isSaving}
        aria-label={isSaved ? "حذف از ذخیره‌شده‌ها" : "ذخیره"}
        aria-pressed={isSaved}
        className="ms-auto inline-flex items-center disabled:cursor-wait disabled:opacity-60"
      >
        <Bookmark
          aria-hidden="true"
          className={`size-6 ${
            isSaved ? "fill-[#1F1A17] text-[#1F1A17]" : "text-[#1F1A17]"
          }`}
        />
      </button>
    </div>
  );
}
