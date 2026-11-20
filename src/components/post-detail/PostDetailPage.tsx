import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  Bookmark,
  ChevronRight,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  X,
} from "lucide-react";
import { getPostDetail } from "@/api/postDetail";
import { getPostComments } from "@/api/comments";
import { formatRelativeTime, toAbsoluteUrl } from "@/lib/feed";
import type { CommentListData, PostDetail } from "@/types/postDetail";
import unknownFace from "@/assets/unknown-face.jpg";
import { CommentItem } from "./CommentItem";
import { CommentComposer } from "./CommentComposer";
import { PostDetailMedia } from "./PostDetailMedia";

export function PostDetailPage() {
  const { postId: postIdParam } = useParams();
  const navigate = useNavigate();

  const [post, setPost] = useState<PostDetail | null>(null);
  const [comments, setComments] = useState<CommentListData | null>(null);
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

  return (
    <div className="fixed inset-0 z-50 bg-black/55">
      <div className="hidden h-full items-center justify-center p-8 md:flex">
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label="بستن"
          className="absolute left-5 top-5 flex size-11 items-center justify-center rounded-full bg-black/50 text-white"
        >
          <X aria-hidden="true" />
        </button>

        <section
          dir="ltr"
          className="grid h-[min(82vh,900px)] w-full max-w-[1320px] grid-cols-[minmax(360px,0.8fr)_minmax(480px,1.2fr)] overflow-hidden rounded-3xl bg-white"
        >
          <PostDetailPanel post={post} comments={comments} avatar={avatar} />
          <PostDetailMedia media={post.media} />
        </section>
      </div>

      <div className="flex h-dvh flex-col bg-white md:hidden" dir="rtl">
        <header className="flex h-14 shrink-0 items-center gap-3 border-b border-[#EBE2DA] px-4">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label="بازگشت"
            className="flex size-9 items-center justify-center"
          >
            <ChevronRight aria-hidden="true" />
          </button>
          <span className="font-bold">پست</span>
        </header>

        <AuthorRow post={post} avatar={avatar} />

        <div className="h-[min(52dvh,520px)] shrink-0">
          <PostDetailMedia media={post.media} />
        </div>

        <ActionRow post={post} />

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          <CommentList comments={comments.comments} />
        </div>

        <CommentComposer disabled={post.comments_disabled} />
      </div>
    </div>
  );
}

function PostDetailPanel({
  post,
  comments,
  avatar,
}: {
  post: PostDetail;
  comments: CommentListData;
  avatar: string;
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

      <ActionRow post={post} />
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

function ActionRow({ post }: { post: PostDetail }) {
  return (
    <div
      className="flex h-[58px] shrink-0 items-center gap-4 border-y border-[#EBE2DA] px-4"
      dir="rtl"
    >
      <button type="button" aria-label="لایک">
        <Heart aria-hidden="true" />
        <span className="ms-1 text-xs">{post.likeCount}</span>
      </button>
      <button type="button" aria-label="دیدگاه">
        <MessageCircle aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="ارسال پست"
        disabled
        title="فعلاً در دسترس نیست"
      >
        <Send aria-hidden="true" />
      </button>
      <button type="button" aria-label="ذخیره" className="ms-auto">
        <Bookmark aria-hidden="true" />
      </button>
    </div>
  );
}

function CommentList({
  comments,
}: {
  comments: CommentListData["comments"];
}) {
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
        <CommentItem key={comment.id} comment={comment} />
      ))}
    </div>
  );
}

