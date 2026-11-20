import { Heart } from "lucide-react";
import { formatRelativeTime, toAbsoluteUrl } from "@/lib/feed";
import type { PostComment } from "@/types/postDetail";
import unknownFace from "@/assets/unknown-face.jpg";

interface Props {
  comment: PostComment;
  onLike?: (commentId: number) => void;
  onReply?: (comment: PostComment) => void;
}

export function CommentItem({ comment, onLike, onReply }: Props) {
  const avatar = comment.author.profile_pic
    ? toAbsoluteUrl(comment.author.profile_pic) ?? unknownFace
    : unknownFace;

  return (
    <article className="flex gap-3" dir="rtl">
      <img
        src={avatar}
        alt=""
        className="size-9 shrink-0 rounded-full object-cover"
      />

      <div className="min-w-0 flex-1">
        <p className="text-sm leading-6 text-[#1F1A17]">
          <span className="font-bold">
            {comment.author.display_name || comment.author.user_name}
          </span>{" "}
          {comment.content}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#78716C]">
          <span>{formatRelativeTime(comment.created_at)}</span>
          <span>{comment.likeCount} پسند</span>

          <button
            type="button"
            onClick={() => onReply?.(comment)}
            disabled={!onReply}
            className="font-medium hover:text-[#1F1A17] disabled:cursor-default disabled:opacity-60"
          >
            پاسخ
          </button>

          {comment.replyCount > 0 && (
            <span>{comment.replyCount} پاسخ</span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onLike?.(comment.id)}
        disabled={!onLike}
        aria-label={comment.isLiked ? "حذف لایک دیدگاه" : "لایک دیدگاه"}
        aria-pressed={comment.isLiked}
        className="mt-1 flex size-7 shrink-0 items-center justify-center disabled:cursor-default"
      >
        <Heart
          aria-hidden="true"
          className={`size-4 ${
            comment.isLiked
              ? "fill-[#D43A0C] text-[#D43A0C]"
              : "text-[#78716C]"
          }`}
        />
      </button>
    </article>
  );
}
