import { useCallback, useEffect, useRef, useState } from "react";
import { useOutletContext } from "react-router";
import { Compass, RefreshCw } from "lucide-react";
import { getHomeFeed } from "@/api/homefeed";
import { likePost, unlikePost } from "@/api/like";
import { savePost, unsavePost } from "@/api/savedPosts";
import type { HomeFeedPost } from "@/types/homefeed";
import type { UpdatedPost } from "@/types/editpost";
import type { NewPostOutletContext } from "@/types/newpost";
import { PostCard } from "./PostCard";
import { FeedSkeleton } from "./FeedSkeleton";
import { StoriesBar } from "@/components/stories/StoriesBar";
import { POST_DELETED_EVENT } from "@/lib/postEvents";
import { SharePostModal } from "@/components/share-post/SharePostModal";
import {
  notifySavedPostStateChanged,
  subscribeToSavedPostState,
} from "@/lib/savedPostEvents";

export function HomeFeed() {
  const { postsVersion } = useOutletContext<NewPostOutletContext>();

  const [posts, setPosts] = useState<HomeFeedPost[]>([]);
  const [shareTarget, setShareTarget] = useState<HomeFeedPost | null>(null);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [initialLoading, setInitialLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [pendingSaveIds, setPendingSaveIds] = useState<Set<number>>(
    () => new Set(),
  );

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const saveLocks = useRef(new Set<number>());

  useEffect(() => {
    function handlePostDeleted(event: Event) {
      const postId = (event as CustomEvent<number>).detail;
      setPosts((current) => current.filter((post) => post.id !== postId));
    }

    window.addEventListener(POST_DELETED_EVENT, handlePostDeleted);
    return () => window.removeEventListener(POST_DELETED_EVENT, handlePostDeleted);
  }, []);

  useEffect(
    () =>
      subscribeToSavedPostState(({ postId, isSaved }) => {
        setPosts((current) =>
          current.map((post) =>
            post.id === postId ? { ...post, isSaved } : post,
          ),
        );
        setShareTarget((current) =>
          current?.id === postId ? { ...current, isSaved } : current,
        );
      }),
    [],
  );

  // نگه‌داشتن آخرین وضعیت برای استفاده در callback پایدار و Observer
  const stateRef = useRef({ nextCursor, hasMore, loadingMore, initialLoading });
  useEffect(() => {
    stateRef.current = { nextCursor, hasMore, loadingMore, initialLoading };
  }, [nextCursor, hasMore, loadingMore, initialLoading]);

  const loadMore = useCallback(async () => {
    const { nextCursor: cursor, hasMore: more, loadingMore: loading, initialLoading: initial } =
      stateRef.current;
    if (loading || initial || !more) return;

    setLoadingMore(true);
    try {
      const data = await getHomeFeed(cursor ?? undefined);
      setPosts((prev) => [...prev, ...data.data.posts]);
      setNextCursor(data.data.pagination.nextCursor);
      setHasMore(data.data.pagination.hasMore);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطا در بارگذاری ادامه‌ی خوراک");
      setHasMore(false);
    } finally {
      setLoadingMore(false);
    }
  }, []);

  // بارگذاری اولیه (و بارگذاری مجدد پس از ساخت پست جدید)
  useEffect(() => {
    let ignore = false;
    setInitialLoading(true);
    setError(null);

    getHomeFeed()
      .then((data) => {
        if (ignore) return;
        setPosts(data.data.posts);
        setNextCursor(data.data.pagination.nextCursor);
        setHasMore(data.data.pagination.hasMore);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err instanceof Error ? err.message : "خطا در دریافت خوراک");
      })
      .finally(() => {
        if (!ignore) setInitialLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [postsVersion, reloadKey]);

  // اسکرول بی‌نهایت
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMore();
        }
      },
      { rootMargin: "400px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMore, initialLoading, hasMore]);

  const toggleLike = useCallback(
    async (postId: number) => {
      const target = posts.find((p) => p.id === postId);
      if (!target) return;

      const wasLiked = target.isLiked;
      const previousCount = target.likeCount;

      // به‌روزرسانی خوش‌بینانه
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? {
                ...p,
                isLiked: !wasLiked,
                likeCount: previousCount + (wasLiked ? -1 : 1),
              }
            : p,
        ),
      );

      try {
        const result = wasLiked ? await unlikePost(postId) : await likePost(postId);
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, isLiked: result.data.isLiked, likeCount: result.data.likeCount }
              : p,
          ),
        );
      } catch {
        // در صورت خطا، وضعیت قبلی را برمی‌گردانیم
        setPosts((prev) =>
          prev.map((p) =>
            p.id === postId
              ? { ...p, isLiked: wasLiked, likeCount: previousCount }
              : p,
          ),
        );
      }
    },
    [posts],
  );

  const toggleSave = useCallback(
    async (postId: number) => {
      const target = posts.find((post) => post.id === postId);
      if (!target || saveLocks.current.has(postId)) return;

      saveLocks.current.add(postId);
      setPendingSaveIds((current) => new Set(current).add(postId));

      const wasSaved = target.isSaved;
      const nextSaved = !wasSaved;

      setPosts((current) =>
        current.map((post) =>
          post.id === postId ? { ...post, isSaved: nextSaved } : post,
        ),
      );

      try {
        const result = nextSaved
          ? await savePost(postId)
          : await unsavePost(postId);

        notifySavedPostStateChanged({
          postId,
          isSaved: result.data.isSaved,
        });
      } catch {
        setPosts((current) =>
          current.map((post) =>
            post.id === postId ? { ...post, isSaved: wasSaved } : post,
          ),
        );
      } finally {
        saveLocks.current.delete(postId);
        setPendingSaveIds((current) => {
          const next = new Set(current);
          next.delete(postId);
          return next;
        });
      }
    },
    [posts],
  );

  const handlePostUpdated = useCallback((updated: UpdatedPost) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === updated.id
          ? {
              ...post,
              caption: updated.caption,
              hashtags: updated.hashtags.map((h) => ({
                hashtag: h.hashtag,
              })),
            }
          : post,
      ),
    );
  }, []);

  return (
    <div className="flex flex-col gap-6">
      <StoriesBar />

      <div className="flex flex-col gap-6 px-4 md:px-0">
        {initialLoading ? (
          <FeedSkeleton count={3} />
        ) : error && posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
            <Compass className="size-10 text-[#78716C]" />
            <p className="text-[15px] font-bold text-[#1F1A17]">
              خطا در دریافت خوراک
            </p>
            <p className="text-[13px] text-[#78716C]">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#B94418] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#A53A12]"
            >
              <RefreshCw className="size-4" />
              تلاش دوباره
            </button>
          </div>
        ) : posts.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-center">
            <Compass className="size-10 text-[#78716C]" />
            <h1 className="text-[16px] font-bold text-[#1F1A17]">
              هنوز پستی در خوراک تو نیست
            </h1>
            <p className="max-w-[320px] text-[13px] text-[#78716C]">
              افرادی را دنبال کن تا پست‌های تازه‌ی آن‌ها را اینجا ببینی.
            </p>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onToggleLike={toggleLike}
                onToggleSave={toggleSave}
                onOpenShare={() => {
                  setShareTarget(post);
                  setIsShareOpen(true);
                }}
                isSaving={pendingSaveIds.has(post.id)}
                onPostUpdated={handlePostUpdated}
                onPostDeleted={(postId) =>
                  setPosts((current) => current.filter((item) => item.id !== postId))
                }
              />
            ))}

            {shareTarget && (
              <SharePostModal
                open={isShareOpen}
                onOpenChange={setIsShareOpen}
                postId={shareTarget.id}
                isCloseFriends={shareTarget.is_close_friends}
                isSaved={shareTarget.isSaved}
              />
            )}

            {loadingMore && <FeedSkeleton count={1} />}

            {error && posts.length > 0 && (
              <p className="text-center text-[13px] text-[#B3261E]">{error}</p>
            )}

            {hasMore && (
              <div
                ref={sentinelRef}
                className="flex h-10 items-center justify-center"
              >
                <span className="size-4 animate-spin rounded-full border-2 border-[#B94418] border-t-transparent" />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
