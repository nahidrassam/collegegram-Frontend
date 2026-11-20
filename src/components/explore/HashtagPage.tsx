
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { getHashtagPosts } from "@/api/explore";
import type { ExplorePost } from "@/types/explore";

function HashtagPage() {
  const { hashtagId } = useParams<{ hashtagId: string }>();
  const navigate = useNavigate();

  const [hashtagName, setHashtagName] = useState("");
  const [posts, setPosts] = useState<ExplorePost[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const observerRef = useRef<HTMLDivElement | null>(null);
  const isLoadingMoreRef = useRef(false);

  const loadHashtagPosts = useCallback(async () => {
    const id = Number(hashtagId);

    if (!Number.isInteger(id) || id <= 0) {
      setError("هشتگ موردنظر معتبر نیست.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    setPosts([]);
    setHashtagName("");
    setNextCursor(null);
    setHasMore(false);

    try {
      const response = await getHashtagPosts(id);

      setHashtagName(response.data.hashtag.name);
      setPosts(response.data.posts);
      setNextCursor(response.data.pagination.nextCursor);
      setHasMore(response.data.pagination.hasMore);
    } catch {
      setError("دریافت پست‌های این هشتگ با خطا مواجه شد.");
    } finally {
      setLoading(false);
    }
  }, [hashtagId]);

  useEffect(() => {
    loadHashtagPosts();
  }, [loadHashtagPosts, retryCount]);

  const loadMorePosts = useCallback(async () => {
    const id = Number(hashtagId);

    if (
      !Number.isInteger(id) ||
      id <= 0 ||
      !hasMore ||
      !nextCursor ||
      loading ||
      isLoadingMoreRef.current
    ) {
      return;
    }

    isLoadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const response = await getHashtagPosts(id, 9, nextCursor);

      setPosts((previousPosts) => {
        const existingIds = new Set(previousPosts.map((post) => post.id));
        const newPosts = response.data.posts.filter(
          (post) => !existingIds.has(post.id),
        );

        return [...previousPosts, ...newPosts];
      });

      setNextCursor(response.data.pagination.nextCursor);
      setHasMore(response.data.pagination.hasMore);
    } catch {
      setError("بارگذاری پست‌های بیشتر با خطا مواجه شد.");
    } finally {
      isLoadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [hashtagId, hasMore, nextCursor, loading]);

  useEffect(() => {
    const observerElement = observerRef.current;

    if (!observerElement || !hasMore || loading || loadingMore || error) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMorePosts();
        }
      },
      {
        root: document.querySelector(".explore-scroll-container"),
        rootMargin: "200px",
      },
    );

    observer.observe(observerElement);

    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, error, loadMorePosts]);

  return (
    <section className="hashtag-page">
      <header className="hashtag-page-header">
        <button
          type="button"
          className="hashtag-back-button"
          onClick={() => navigate("/explore")}
          aria-label="بازگشت به کاوش"
        >
          <span aria-hidden="true">←</span>
        </button>

        <h1>{hashtagName ? `#${hashtagName}` : "هشتگ"}</h1>
      </header>

      {loading ? (
        <div className="hashtag-grid">
          {Array.from({ length: 9 }).map((_, index) => (
            <div className="hashtag-skeleton" key={index} />
          ))}
        </div>
      ) : error && posts.length === 0 ? (
        <div className="hashtag-error">
          <p>{error}</p>
          <button
            type="button"
            className="hashtag-retry-button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            تلاش مجدد
          </button>
        </div>
      ) : posts.length === 0 ? (
        <p className="hashtag-empty">هنوز پستی برای این هشتگ وجود ندارد.</p>
      ) : (
        <>
          <div className="hashtag-grid">
            {posts.map((post) => {
              const firstMedia = post.media[0];

              return (
                <button
                  type="button"
                  className="hashtag-post"
                  key={post.id}
                  onClick={() => navigate(`/posts/${post.id}`)}
                  aria-label={`مشاهده پست ${post.id}`}
                >
                  {firstMedia ? (
                    <img
                      className="hashtag-post-image"
                      src={firstMedia.image_url}
                      alt={post.caption || "تصویر پست"}
                      loading="lazy"
                    />
                  ) : (
                    <div className="hashtag-post-no-media">
                      بدون تصویر
                    </div>
                  )}

                  {post.media.length > 1 && (
                    <span className="hashtag-post-indicator" aria-label="چند تصویر">
                      ▧
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="hashtag-error">
              <p>{error}</p>
              <button
                type="button"
                className="hashtag-retry-button"
                onClick={loadMorePosts}
              >
                تلاش مجدد
              </button>
            </div>
          )}

          {hasMore && (
            <div ref={observerRef} className="hashtag-observer">
              {loadingMore && (
                <span className="hashtag-spinner" aria-label="در حال بارگذاری" />
              )}
            </div>
          )}

          {!hasMore && (
            <p className="hashtag-end-message">
              همه پست‌های این هشتگ نمایش داده شدند.
            </p>
          )}
        </>
      )}
    </section>
  );
}

export default HashtagPage;
