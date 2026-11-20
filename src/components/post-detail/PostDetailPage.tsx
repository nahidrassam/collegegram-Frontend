import { useEffect, useRef, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { getPostDetail } from "@/api/postDetail";
import { createPostComment, getPostComments } from "@/api/comments";
import { likePost, unlikePost } from "@/api/like";
import { savePost, unsavePost } from "@/api/savedPosts";
import { formatRelativeTime, toAbsoluteUrl } from "@/lib/feed";
import type {
  CommentListData,
  PostComment,
  PostDetail,
} from "@/types/postDetail";
import unknownFace from "@/assets/unknown-face.jpg";
import { CommentComposer } from "./CommentComposer";
import { CommentList } from "./CommentList";
import { PostDetailDesktop } from "./PostDetailDesktop";
import { PostDetailActions } from "./PostDetailActions";
import { PostDetailMedia } from "./PostDetailMedia";
import { PostDetailMobile } from "./PostDetailMobile";
import { PostDetailHeader } from "./PostDetailHeader";
import { CommentSuccessToast } from "./CommentSuccessToast";

export function PostDetailPage() {
  const { postId: postIdParam } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<CommentListData | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [showCommentSuccess, setShowCommentSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const likePendingRef = useRef(false);

  useEffect(() => {
    const postId = Number(postIdParam);

    if (!Number.isSafeInteger(postId) || postId < 1) {
      setError("شناسه‌ی پست معتبر نیست");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadPost() {
      try {
        const [postResult, commentsResult] = await Promise.all([
          getPostDetail(postId),
          getPostComments(postId),
        ]);

        if (cancelled) return;

        setPost(postResult.data);
        setComments(commentsResult.data);
      } catch (loadError) {
        if (cancelled) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "دریافت پست با خطا روبه‌رو شد",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadPost();

    return () => {
      cancelled = true;
    };
  }, [postIdParam]);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
        <p className="rounded-xl bg-white px-5 py-3 text-sm">در حال بارگذاری پست…</p>
      </div>
    );
  }

  if (error || !post || !comments) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">
        <div className="rounded-2xl bg-white p-6 text-center" dir="rtl">
          <p className="mb-4 text-sm text-[#70655E]">
            {error ?? "پست پیدا نشد"}
          </p>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-full bg-[#B94418] px-5 py-2 text-sm font-bold text-white"
          >
            بازگشت
          </button>
        </div>
      </div>
    );
  }

  const avatar = post.author.profile_pic
    ? toAbsoluteUrl(post.author.profile_pic) ?? unknownFace
    : unknownFace;
  const closePost = () => navigate(-1);
  const author = (
    <PostDetailHeader
      author={post.author}
      avatar={avatar}
      createdAt={post.created_at}
      relativeTime={formatRelativeTime(post.created_at)}
    />
  );
  const media = <PostDetailMedia media={post.media} />;
  const toggleSave = async () => {
    if (isSaving) return;

    const previousState = isSaved;
    const nextState = !previousState;
    setIsSaved(nextState);
    setIsSaving(true);

    try {
      const result = nextState
        ? await savePost(post.id)
        : await unsavePost(post.id);
      setIsSaved(result.data.isSaved);
    } catch {
      setIsSaved(previousState);
    } finally {
      setIsSaving(false);
    }
  };
  const toggleLike = async () => {
    if (likePendingRef.current) return;

    likePendingRef.current = true;
    setIsLiking(true);

    const wasLiked = post.isLiked;
    const previousCount = post.likeCount;
    const nextLiked = !wasLiked;
    const optimisticCount = previousCount + (wasLiked ? -1 : 1);

    setPost((current) =>
      current
        ? { ...current, isLiked: nextLiked, likeCount: optimisticCount }
        : current,
    );

    try {
      const result = wasLiked
        ? await unlikePost(post.id)
        : await likePost(post.id);

      setPost((current) =>
        current
          ? {
              ...current,
              isLiked: result.data.isLiked,
              likeCount: result.data.likeCount,
            }
          : current,
      );
    } catch {
      setPost((current) =>
        current
          ? {
              ...current,
              isLiked: wasLiked,
              likeCount: previousCount,
            }
          : current,
      );
    } finally {
      likePendingRef.current = false;
      setIsLiking(false);
    }
  };
  const submitComment = async (content: string): Promise<boolean> => {
    if (isSubmittingComment || post.comments_disabled) return false;

    setIsSubmittingComment(true);
    setCommentError(null);

    try {
      const result = await createPostComment(post.id, content);
      const newComment: PostComment = {
        ...result.data,
        replyCount: 0,
      };

      setComments((current) =>
        current
          ? {
              ...current,
              comments: [...current.comments, newComment],
              totalCount: result.data.totalCount,
            }
          : current,
      );

      setShowCommentSuccess(true);
      return true;
    } catch (submitError) {
      setCommentError(
        submitError instanceof Error
          ? submitError.message
          : "ثبت دیدگاه انجام نشد",
      );
      return false;
    } finally {
      setIsSubmittingComment(false);
    }
  };
  const actions = (
    <PostDetailActions
      likeCount={post.likeCount}
      isLiked={post.isLiked}
      commentCount={comments.totalCount}
      isSaved={isSaved}
      isLiking={isLiking}
      isSaving={isSaving}
      onToggleLike={toggleLike}
      onToggleSave={toggleSave}
    />
  );
  const commentsView = <CommentList comments={comments.comments} />;
  const composer = (
    <div className="shrink-0">
      {commentError && (
        <p role="alert" className="px-4 py-1 text-xs text-[#B3261E]">
          {commentError}
        </p>
      )}
      <CommentComposer
        disabled={post.comments_disabled}
        submitting={isSubmittingComment}
        onSubmit={submitComment}
      />
    </div>
  );
  const desktopPanel = (
    <PostDetailPanel
      post={post}
      comments={comments}
      avatar={avatar}
      actions={actions}
      composer={composer}
    />
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/55">
      <PostDetailDesktop
        panel={desktopPanel}
        media={media}
        onClose={closePost}
      />
      <PostDetailMobile
        author={author}
        media={media}
        actions={actions}
        comments={commentsView}
        composer={composer}
        onBack={closePost}
      />
      <CommentSuccessToast
        show={showCommentSuccess}
        onHide={() => setShowCommentSuccess(false)}
      />
    </div>
  );
}

function PostDetailPanel({
  post,
  comments,
  avatar,
  actions,
  composer,
}: {
  post: PostDetail;
  comments: CommentListData;
  avatar: string;
  actions: ReactNode;
  composer: ReactNode;
}) {
  return (
    <div
      dir="rtl"
      className="flex min-h-0 flex-col overflow-hidden border-r border-[#EBE2DA]"
    >
      <PostDetailHeader
        author={post.author}
        avatar={avatar}
        createdAt={post.created_at}
        relativeTime={formatRelativeTime(post.created_at)}
      />

      <div className="border-t border-[#EBE2DA] px-5 py-4">
        {post.caption && (
          <p className="text-sm leading-7 text-[#1F1A17]">
            <span className="font-bold">
              {post.author.display_name || post.author.user_name}
            </span>{" "}
            {post.caption}
          </p>
        )}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2">
        <CommentList comments={comments.comments} />
      </div>

      {actions}
      {composer}
    </div>
  );
}

