import { useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { useLocation, useNavigate, useParams, type Location } from "react-router";
import { getPostDetail } from "@/api/postDetail";
import { getStoryFeed } from "@/api/stories";
import {
  createCommentReply,
  createPostComment,
  getPostComments,
  likeComment,
  unlikeComment,
} from "@/api/comments";
import { likePost, unlikePost } from "@/api/like";
import { savePost, unsavePost } from "@/api/savedPosts";
import { formatRelativeTime, toAbsoluteUrl } from "@/lib/feed";
import { getCurrentUserId } from "@/lib/auth";
import { deletePost } from "@/api/posts";
import { notifyPostDeleted } from "@/lib/postEvents";
import type {
  CommentListData,
  PostComment,
  PostDetail,
} from "@/types/postDetail";
import type { UpdatedPost } from "@/types/editpost";
import unknownFace from "@/assets/unknown-face.jpg";
import { CommentComposer } from "./CommentComposer";
import { CommentList } from "./CommentList";
import { PostDetailDesktop } from "./PostDetailDesktop";
import { PostDetailActions } from "./PostDetailActions";
import { PostDetailMedia } from "./PostDetailMedia";
import { PostDetailMobile } from "./PostDetailMobile";
import { PostDetailHeader, type StoryRing } from "./PostDetailHeader";
import { CommentSuccessToast } from "./CommentSuccessToast";
import EditPostModal from "@/components/posts/EditPostModal";
import { SharePostModal } from "@/components/share-post/SharePostModal";
import {
  notifySavedPostStateChanged,
  subscribeToSavedPostState,
} from "@/lib/savedPostEvents";

export function PostDetailPage() {
  const { postId: postIdParam } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const hasBackgroundLocation = Boolean(
    (location.state as { backgroundLocation?: Location } | null)
      ?.backgroundLocation,
  );
  const closePost = () => {
    if (hasBackgroundLocation) {
      navigate(-1);
      return;
    }

    navigate("/home", { replace: true });
  };

  const [post, setPost] = useState<PostDetail | null>(null);
  const [storyRing, setStoryRing] = useState<StoryRing>(null);
  const [comments, setComments] = useState<CommentListData | null>(null);
  const [replyTreeVersion, setReplyTreeVersion] = useState(0);
  const [replyTarget, setReplyTarget] = useState<PostComment | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isLiking, setIsLiking] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [pendingCommentLikes, setPendingCommentLikes] = useState<Set<number>>(
    () => new Set(),
  );
  const [commentError, setCommentError] = useState<string | null>(null);
  const [showCommentSuccess, setShowCommentSuccess] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const likePendingRef = useRef(false);
  const commentLikeLocks = useRef(new Set<number>());
  const desktopCommentInputRef = useRef<HTMLInputElement>(null);
  const mobileCommentInputRef = useRef<HTMLInputElement>(null);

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
        setIsSaved(postResult.data.isSaved);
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

  useEffect(() => {
    const authorId = post?.author.id;
    if (!authorId) {
      setStoryRing(null);
      return;
    }

    let active = true;
    setStoryRing(null);

    getStoryFeed()
      .then((groups) => {
        const stories =
          groups.find((group) => group.author.id === authorId)?.stories ?? [];

        const status: StoryRing = stories.some((story) => story.isCloseFriends)
          ? "close-friends"
          : stories.length > 0
            ? "regular"
            : null;

        if (active) setStoryRing(status);
      })
      .catch(() => {
        if (active) setStoryRing(null);
      });

    return () => {
      active = false;
    };
  }, [post?.author.id]);

  useEffect(
    () =>
      subscribeToSavedPostState(({ postId: changedPostId, isSaved: saved }) => {
        if (post?.id === changedPostId) setIsSaved(saved);
      }),
    [post?.id],
  );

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
            onClick={closePost}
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
  const handleDeletePost = async () => {
    await deletePost(post.id);
    notifyPostDeleted(post.id);
    closePost();
  };
  const currentUserId = getCurrentUserId();
  const isOwner = currentUserId !== null && currentUserId === post.author.id;
  const author = (
    <PostDetailHeader
      author={post.author}
      avatar={avatar}
      createdAt={post.created_at}
      relativeTime={formatRelativeTime(post.created_at)}
      storyRing={storyRing}
      isOwner={isOwner}
      onEdit={() => setIsEditOpen(true)}
      onDelete={handleDeletePost}
      postId={post.id}
    />
  );
  const media = <PostDetailMedia media={post.media} />;
  const caption =
    post.caption || post.hashtags.length > 0 ? (
      <div className="shrink-0 border-b border-[#EBE2DA] px-4 py-3" dir="rtl">
        {post.caption && (
          <p className="text-sm leading-7 text-[#1F1A17]">
            <span className="font-bold">
              {post.author.display_name || post.author.user_name}
            </span>{" "}
            {post.caption}
          </p>
        )}
        <PostHashtags hashtags={post.hashtags} />
      </div>
    ) : null;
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
      notifySavedPostStateChanged({
        postId: post.id,
        isSaved: result.data.isSaved,
      });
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
  const handlePostUpdated = (updated: UpdatedPost) => {
    setPost((current) =>
      current
        ? { ...current, caption: updated.caption, hashtags: updated.hashtags }
        : current,
    );
  };
  const submitComment = async (content: string): Promise<boolean> => {
    if (isSubmittingComment || post.comments_disabled) return false;

    setIsSubmittingComment(true);
    setCommentError(null);

    try {
      if (replyTarget) {
        const result = await createCommentReply(replyTarget.id, content);

        setComments((current) =>
          current
            ? {
                ...current,
                comments: current.comments.map((comment) =>
                  comment.id === replyTarget.id
                    ? { ...comment, replyCount: result.data.replyCount }
                    : comment,
                ),
              }
            : current,
        );
        setReplyTreeVersion((version) => version + 1);
      } else {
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
      }

      setReplyTarget(null);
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
  const toggleCommentLike = async (commentId: number) => {
    const target = comments.comments.find(
      (comment) => comment.id === commentId,
    );

    if (!target || commentLikeLocks.current.has(commentId)) return;

    commentLikeLocks.current.add(commentId);
    setPendingCommentLikes((current) => new Set(current).add(commentId));

    const wasLiked = target.isLiked;
    const previousCount = target.likeCount;

    setComments((current) =>
      current
        ? {
            ...current,
            comments: current.comments.map((comment) =>
              comment.id === commentId
                ? {
                    ...comment,
                    isLiked: !wasLiked,
                    likeCount: previousCount + (wasLiked ? -1 : 1),
                  }
                : comment,
            ),
          }
        : current,
    );

    try {
      const result = wasLiked
        ? await unlikeComment(commentId)
        : await likeComment(commentId);

      setComments((current) =>
        current
          ? {
              ...current,
              comments: current.comments.map((comment) =>
                comment.id === commentId
                  ? {
                      ...comment,
                      isLiked: result.data.isLiked,
                      likeCount: result.data.likeCount,
                    }
                  : comment,
              ),
            }
          : current,
      );
    } catch {
      setComments((current) =>
        current
          ? {
              ...current,
              comments: current.comments.map((comment) =>
                comment.id === commentId
                  ? {
                      ...comment,
                      isLiked: wasLiked,
                      likeCount: previousCount,
                    }
                  : comment,
              ),
            }
          : current,
      );
    } finally {
      commentLikeLocks.current.delete(commentId);
      setPendingCommentLikes((current) => {
        const next = new Set(current);
        next.delete(commentId);
        return next;
      });
    }
  };
  const focusCommentInput = () => {
    const visibleInput = [
      desktopCommentInputRef.current,
      mobileCommentInputRef.current,
    ].find((input) => input && input.getClientRects().length > 0);

    visibleInput?.focus({ preventScroll: true });
  };
  const actions = (
    <PostDetailActions
      likeCount={post.likeCount}
      isLiked={post.isLiked}
      commentCount={comments.totalCount}
      isSaved={isSaved}
      isCloseFriends={post.is_close_friends}
      isLiking={isLiking}
      isSaving={isSaving}
      onToggleLike={toggleLike}
      onToggleSave={toggleSave}
      onOpenComments={focusCommentInput}
      onOpenShare={() => setIsShareOpen(true)}
    />
  );
  const commentsView = (
    <CommentList
      comments={comments.comments}
      onLike={toggleCommentLike}
      onReply={(comment) => setReplyTarget(comment)}
      pendingLikeIds={pendingCommentLikes}
      replyTreeVersion={replyTreeVersion}
    />
  );
  const createComposer = (inputRef: Ref<HTMLInputElement>) => (
    <div className="shrink-0">
      {commentError && (
        <p role="alert" className="px-4 py-1 text-xs text-[#B3261E]">
          {commentError}
        </p>
      )}
      <CommentComposer
        disabled={post.comments_disabled}
        submitting={isSubmittingComment}
        replyTo={replyTarget}
        onCancelReply={() => setReplyTarget(null)}
        onSubmit={submitComment}
        inputRef={inputRef}
      />
    </div>
  );
  const desktopComposer = createComposer(desktopCommentInputRef);
  const mobileComposer = createComposer(mobileCommentInputRef);
  const desktopPanel = (
    <PostDetailPanel
      post={post}
      comments={comments}
      avatar={avatar}
      storyRing={storyRing}
      isOwner={isOwner}
      postId={post.id}
      actions={actions}
      composer={desktopComposer}
      onEdit={() => setIsEditOpen(true)}
      onDelete={handleDeletePost}
      onLikeComment={toggleCommentLike}
      onReplyComment={(comment) => setReplyTarget(comment)}
      pendingLikeIds={pendingCommentLikes}
      replyTreeVersion={replyTreeVersion}
    />
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/55">
      <PostDetailDesktop
        panel={desktopPanel}
        media={media}
        onClose={closePost}
      />
      <PostDetailMobile
        author={author}
        media={media}
        actions={actions}
        caption={caption}
        comments={commentsView}
        composer={mobileComposer}
        onBack={closePost}
      />
      <CommentSuccessToast
        show={showCommentSuccess}
        onHide={() => setShowCommentSuccess(false)}
      />
      <EditPostModal
        isOpen={isEditOpen}
        postId={post.id}
        onClose={() => setIsEditOpen(false)}
        onPostUpdated={handlePostUpdated}
      />
      <SharePostModal
        open={isShareOpen}
        onOpenChange={setIsShareOpen}
        postId={post.id}
        isCloseFriends={post.is_close_friends}
        isSaved={isSaved}
      />
    </div>
  );
}

function PostDetailPanel({
  post,
  comments,
  avatar,
  storyRing,
  isOwner,
  actions,
  composer,
  onEdit,
  onDelete,
  onLikeComment,
  onReplyComment,
  pendingLikeIds,
  replyTreeVersion,
}: {
  post: PostDetail;
  comments: CommentListData;
  avatar: string;
  storyRing: StoryRing;
  isOwner: boolean;
  actions: ReactNode;
  composer: ReactNode;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onLikeComment: (commentId: number) => void;
  onReplyComment: (comment: PostComment) => void;
  pendingLikeIds: ReadonlySet<number>;
  replyTreeVersion: number;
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
        storyRing={storyRing}
        isOwner={isOwner}
        onEdit={onEdit}
        onDelete={onDelete}
        postId={post.id}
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
        <PostHashtags hashtags={post.hashtags} />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-2">
        <CommentList
          comments={comments.comments}
          onLike={onLikeComment}
          onReply={onReplyComment}
          pendingLikeIds={pendingLikeIds}
          replyTreeVersion={replyTreeVersion}
        />
      </div>

      {actions}
      {composer}
    </div>
  );
}

function PostHashtags({ hashtags }: { hashtags: PostDetail["hashtags"] }) {
  if (hashtags.length === 0) return null;

  return (
    <p className="mt-2 flex flex-wrap gap-x-2 text-sm font-medium text-[#B94418]" dir="rtl">
      {hashtags.map((item) => (
        <span key={item.hashtag.id}>#{item.hashtag.name}</span>
      ))}
    </p>
  );
}

