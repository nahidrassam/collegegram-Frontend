import { MoreHorizontal } from "lucide-react";
import type { PostAuthor } from "@/types/postDetail";

export type StoryRing = "regular" | "close-friends" | null;

interface Props {
  author: PostAuthor;
  avatar: string;
  createdAt: string;
  relativeTime: string;
  storyRing?: StoryRing;
}

export function PostDetailHeader({
  author,
  avatar,
  createdAt,
  relativeTime,
  storyRing = null,
}: Props) {
  return (
    <div
      className="flex h-[76px] shrink-0 items-center gap-3 border-b border-[#EBE2DA] px-5"
      dir="rtl"
    >
      <img
        src={avatar}
        alt=""
        className={`size-11 rounded-full object-cover ${
          storyRing === "close-friends"
            ? "ring-2 ring-[#20A04B] ring-offset-2"
            : storyRing === "regular"
              ? "ring-2 ring-[#D43A0C] ring-offset-2"
              : ""
        }`}
      />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">
          {author.display_name || author.user_name}
        </p>
        <time dateTime={createdAt} className="text-xs text-[#78716C]">
          {relativeTime}
        </time>
      </div>

      <button
        type="button"
        aria-label="گزینه‌های بیشتر"
        disabled
        className="flex size-8 items-center justify-center text-[#70655E] disabled:cursor-default"
      >
        <MoreHorizontal aria-hidden="true" />
      </button>
    </div>
  );
}
