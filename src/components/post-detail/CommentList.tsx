import { MessageCircle } from "lucide-react";
import type { PostComment } from "@/types/postDetail";
import { CommentItem } from "./CommentItem";

interface Props {
  comments: PostComment[];
  onLike?: (commentId: number) => void;
  onReply?: (comment: PostComment) => void;
  pendingLikeIds?: ReadonlySet<number>;
  replyTreeVersion?: number;
}

export function CommentList({
  comments,
  onLike,
  onReply,
  pendingLikeIds,
  replyTreeVersion = 0,
}: Props) {
  if (comments.length === 0) {
    return (
      <div className="flex h-full min-h-48 flex-col items-center justify-center text-center">
        <MessageCircle
          className="mb-4 size-9 text-[#70655E]"
          aria-hidden="true"
        />
        <p className="font-bold">هنوز دیدگاهی نیست</p>
        <p className="mt-2 text-sm text-[#78716C]">
          اولین نفری باش که نظر می‌دهد.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5" dir="rtl">
      {comments.map((comment) => (
        <CommentItem
          key={comment.id}
          comment={comment}
          onLike={onLike}
          onReply={onReply}
          isLiking={pendingLikeIds?.has(comment.id)}
          replyTreeVersion={replyTreeVersion}
        />
      ))}
    </div>
  );
}
