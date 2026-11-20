import { useEffect, useState, type ReactNode } from "react";
import { useNavigate, useParams } from "react-router";
import { MoreHorizontal } from "lucide-react";
import { getPostDetail } from "@/api/postDetail";
import { getPostComments } from "@/api/comments";
import { savePost, unsavePost } from "@/api/savedPosts";
import { formatRelativeTime, toAbsoluteUrl } from "@/lib/feed";
import type { CommentListData, PostDetail } from "@/types/postDetail";
import unknownFace from "@/assets/unknown-face.jpg";
import { CommentComposer } from "./CommentComposer";
import { CommentList } from "./CommentList";
import { PostDetailDesktop } from "./PostDetailDesktop";
import { PostDetailActions } from "./PostDetailActions";
import { PostDetailMedia } from "./PostDetailMedia";
import { PostDetailMobile } from "./PostDetailMobile";

export function PostDetailPage() {
  const { postId: postIdParam } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<CommentListData | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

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
  const author = <AuthorRow post={post} avatar={avatar} />;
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
  const actions = (
    <PostDetailActions
      likeCount={post.likeCount}
      isLiked={post.isLiked}
      commentCount={comments.totalCount}
      isSaved={isSaved}
      isSaving={isSaving}
      onToggleSave={toggleSave}
    />
  );
  const commentsView = <CommentList comments={comments.comments} />;
  const composer = <CommentComposer disabled={post.comments_disabled} />;
  const desktopPanel = (
    <PostDetailPanel
      post={post}
      comments={comments}
      avatar={avatar}
      actions={actions}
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
    </div>
  );
}

function PostDetailPanel({
  post,
  comments,
  avatar,
  actions,
}: {
  post: PostDetail;
  comments: CommentListData;
  avatar: string;
  actions: ReactNode;
}) {
  return (
    <div
      dir="rtl"
      className="flex min-h-0 flex-col overflow-hidden border-r border-[#EBE2DA]"
    >
      <AuthorRow post={post} avatar={avatar} />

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
      <CommentComposer disabled={post.comments_disabled} />
    </div>
  );
}

function AuthorRow({
  post,
  avatar,
}: {
  post: PostDetail;
  avatar: string;
}) {
  return (
    <div
      className="flex h-[76px] shrink-0 items-center gap-3 border-b border-[#EBE2DA] px-5"
      dir="rtl"
    >
      <img
        src={avatar}
        alt=""
        className="size-11 rounded-full object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">
          {post.author.display_name || post.author.user_name}
        </p>
        <p className="text-xs text-[#78716C]">
          {formatRelativeTime(post.created_at)}
        </p>
      </div>
      <button type="button" aria-label="گزینه‌های بیشتر">
        <MoreHorizontal aria-hidden="true" />
      </button>
    </div>
  );
}

