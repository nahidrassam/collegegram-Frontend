import { useEffect, useRef, useState } from "react";
import {
  getCommentReplies,
  likeComment,
  unlikeComment,
} from "@/api/comments";
import type { PostComment } from "@/types/postDetail";
import { CommentReplyItem } from "./CommentReplyItem";

interface Props {
  commentId: number;
  replyCount: number;
  isOpen: boolean;
  onLikeReply?: (replyId: number) => void;
  onReplyToReply?: (reply: PostComment) => void;
  pendingLikeIds?: ReadonlySet<number>;
  replyTreeVersion?: number;
}

export function CommentReplies({
  commentId,
  replyCount,
  isOpen,
  onLikeReply,
  onReplyToReply,
  pendingLikeIds,
  replyTreeVersion = 0,
}: Props) {
  const [replies, setReplies] = useState<PostComment[] | null>(null);
  const [loadedReplyCount, setLoadedReplyCount] = useState<number | null>(null);
  const [loadedReplyTreeVersion, setLoadedReplyTreeVersion] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [expandedReplyIds, setExpandedReplyIds] = useState<Set<number>>(
    () => new Set(),
  );
  const [pendingReplyLikeIds, setPendingReplyLikeIds] = useState<Set<number>>(
    () => new Set(),
  );
  const likeLocks = useRef(new Set<number>());

  useEffect(() => {
    if (
      !isOpen ||
      (loadedReplyCount === replyCount &&
        loadedReplyTreeVersion === replyTreeVersion)
    ) {
      return;
    }

    let cancelled = false;

    async function loadReplies() {
      setLoading(true);
      setError(null);

      try {
        const result = await getCommentReplies(commentId);

        if (!cancelled) {
          setReplies(result.data.replies);
          setLoadedReplyCount(replyCount);
          setLoadedReplyTreeVersion(replyTreeVersion);
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "دریافت پاسخ‌ها انجام نشد",
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadReplies();

    return () => {
      cancelled = true;
    };
  }, [
    commentId,
    isOpen,
    loadedReplyCount,
    loadedReplyTreeVersion,
    replyCount,
    replyTreeVersion,
    retryKey,
  ]);

  const toggleReplyLike = async (replyId: number) => {
    const target = replies?.find((reply) => reply.id === replyId);

    if (!target || likeLocks.current.has(replyId)) return;

    likeLocks.current.add(replyId);
    setPendingReplyLikeIds((current) => new Set(current).add(replyId));

    const wasLiked = target.isLiked;
    const previousCount = target.likeCount;

    setReplies(
      (current) =>
        current?.map((reply) =>
          reply.id === replyId
            ? {
                ...reply,
                isLiked: !wasLiked,
                likeCount: previousCount + (wasLiked ? -1 : 1),
              }
            : reply,
        ) ?? null,
    );

    try {
      const result = wasLiked
        ? await unlikeComment(replyId)
        : await likeComment(replyId);

      setReplies(
        (current) =>
          current?.map((reply) =>
            reply.id === replyId
              ? {
                  ...reply,
                  isLiked: result.data.isLiked,
                  likeCount: result.data.likeCount,
                }
              : reply,
          ) ?? null,
      );
    } catch {
      setReplies(
        (current) =>
          current?.map((reply) =>
            reply.id === replyId
              ? {
                  ...reply,
                  isLiked: wasLiked,
                  likeCount: previousCount,
                }
              : reply,
          ) ?? null,
      );
    } finally {
      likeLocks.current.delete(replyId);
      setPendingReplyLikeIds((current) => {
        const next = new Set(current);
        next.delete(replyId);
        return next;
      });
    }
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <p className="me-12 mt-3 text-xs text-[#78716C]" role="status">
        در حال دریافت پاسخ‌ها…
      </p>
    );
  }

  if (error) {
    return (
      <div className="me-12 mt-3 flex items-center gap-3 text-xs" role="alert">
        <span className="text-[#B3261E]">{error}</span>
        <button
          type="button"
          onClick={() => setRetryKey((key) => key + 1)}
          className="font-bold text-[#B94418]"
        >
          تلاش دوباره
        </button>
      </div>
    );
  }

  if (!replies?.length) {
    return (
      <p className="me-12 mt-3 text-xs text-[#78716C]">
        هنوز پاسخی ثبت نشده است.
      </p>
    );
  }

  return (
    <div
      className="me-8 mt-3 space-y-4 border-r border-[#EBE2DA] pe-3"
      dir="rtl"
    >
      {replies.map((reply) => {
        const isReplyOpen = expandedReplyIds.has(reply.id);

        return (
          <div key={reply.id}>
            <CommentReplyItem
              reply={reply}
              onLike={onLikeReply ?? toggleReplyLike}
              onReply={onReplyToReply}
              isLiking={
                pendingLikeIds?.has(reply.id) ||
                pendingReplyLikeIds.has(reply.id)
              }
              repliesOpen={isReplyOpen}
              onToggleReplies={() =>
                setExpandedReplyIds((current) => {
                  const next = new Set(current);
                  if (next.has(reply.id)) next.delete(reply.id);
                  else next.add(reply.id);
                  return next;
                })
              }
            />
            {reply.replyCount > 0 && (
              <CommentReplies
                commentId={reply.id}
                replyCount={reply.replyCount}
                isOpen={isReplyOpen}
                onLikeReply={onLikeReply}
                onReplyToReply={onReplyToReply}
                pendingLikeIds={pendingLikeIds}
                replyTreeVersion={replyTreeVersion}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
