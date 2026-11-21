import { Heart } from "lucide-react";
import { formatCount, formatRelativeTime, toAbsoluteUrl } from "@/lib/feed";
import type { PostComment } from "@/types/postDetail";
import unknownFace from "@/assets/unknown-face.jpg";

interface Props {
  reply: PostComment;
  onLike?: (replyId: number) => void;
  onReply?: (reply: PostComment) => void;
  isLiking?: boolean;
  repliesOpen?: boolean;
  onToggleReplies?: () => void;
}

export function CommentReplyItem({
  reply,
  onLike,
  onReply,
  isLiking = false,
  repliesOpen = false,
  onToggleReplies,
}: Props) {
  const avatar = reply.author.profile_pic
    ? toAbsoluteUrl(reply.author.profile_pic) ?? unknownFace
    : unknownFace;

  return (
    <article className="flex gap-2" dir="rtl">
      <img
        src={avatar}
        alt=""
        className="size-7 shrink-0 rounded-full object-cover"
      />

      <div className="min-w-0 flex-1">
        <p className="text-xs leading-5 text-[#1F1A17]">
          <span className="font-bold">
            {reply.author.display_name || reply.author.user_name}
          </span>{" "}
          {reply.content}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#78716C]">
          <time dateTime={reply.created_at}>
            {formatRelativeTime(reply.created_at)}
          </time>
          <span>{formatCount(reply.likeCount)} پسند</span>
          <button
            type="button"
            onClick={() => onReply?.(reply)}
            disabled={!onReply}
            className="font-medium hover:text-[#1F1A17] disabled:cursor-default disabled:opacity-60"
          >
            پاسخ
          </button>
          {reply.replyCount > 0 && (
            <button
              type="button"
              onClick={onToggleReplies}
              aria-expanded={repliesOpen}
              className="font-medium hover:text-[#1F1A17]"
            >
              {repliesOpen
                ? "بستن پاسخ‌ها"
                : `مشاهده ${formatCount(reply.replyCount)} پاسخ`}
            </button>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onLike?.(reply.id)}
        disabled={!onLike || isLiking}
        aria-label={reply.isLiked ? "حذف لایک پاسخ" : "لایک پاسخ"}
        aria-pressed={reply.isLiked}
        className="mt-1 flex size-7 shrink-0 items-center justify-center disabled:cursor-default disabled:opacity-60"
      >
        <Heart
          aria-hidden="true"
          className={`size-4 ${
            reply.isLiked
              ? "fill-[#D43A0C] text-[#D43A0C]"
              : "text-[#78716C]"
          }`}
        />
      </button>
    </article>
  );
}
