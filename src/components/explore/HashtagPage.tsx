
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { Image } from "lucide-react";
import { getHashtagPosts } from "@/api/explore";
import type { ExplorePost } from "@/types/explore";

function HashtagPage() {
  const { hashtagId } = useParams<{ hashtagId: string }>();
  const navigate = useNavigate();
  const location = useLocation();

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
  const requestIdRef = useRef(0);

  const loadHashtagPosts = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    const id = Number(hashtagId);

    setLoading(true);
    setError("");
    setPosts([]);
    setHashtagName("");
    setNextCursor(null);
    setHasMore(false);
    isLoadingMoreRef.current = false;
    setLoadingMore(false);

    if (!Number.isInteger(id) || id <= 0) {
      setError("هشتگ موردنظر معتبر نیست.");
      setLoading(false);
      return;
    }

    try {
      const response = await getHashtagPosts(id);

      if (requestId !== requestIdRef.current) return;

      setHashtagName(response.data.hashtag.name);
      setPosts(response.data.posts);
      setNextCursor(response.data.pagination.nextCursor);
      setHasMore(response.data.pagination.hasMore);
    } catch {
      if (requestId !== requestIdRef.current) return;
      setError("دریافت پست‌های این هشتگ با خطا مواجه شد.");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
      }
    }
  }, [hashtagId]);

  useEffect(() => {
    loadHashtagPosts();

    return () => {
      requestIdRef.current += 1;
    };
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

    const requestId = requestIdRef.current;

    isLoadingMoreRef.current = true;
    setLoadingMore(true);
    setError("");

    try {
      const response = await getHashtagPosts(id, 9, nextCursor);

      if (requestId !== requestIdRef.current) return;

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
      if (requestId !== requestIdRef.current) return;
      setError("بارگذاری پست‌های بیشتر با خطا مواجه شد.");
    } finally {
      if (requestId === requestIdRef.current) {
        isLoadingMoreRef.current = false;
        setLoadingMore(false);
      }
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

  const retryLoadMore = () => {
    setError("");
    loadMorePosts();
  };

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

      {loading && (
        <div className="hashtag-grid" aria-label="در حال بارگذاری">
          {Array.from({ length: 9 }).map((_, index) => (
            <div className="hashtag-skeleton" key={index} />
          ))}
        </div>
      )}

      {!loading && error && posts.length === 0 && (
        <div className="hashtag-error">
          <div className="hashtag-state-icon">
            <Image />
          </div>
          <p>{error}</p>
          <button
            type="button"
            className="hashtag-retry-button"
            onClick={() => setRetryCount((count) => count + 1)}
          >
            تلاش دوباره
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className="hashtag-empty">
          <div className="hashtag-state-icon">
            <Image />
          </div>
          <h2>محتوایی برای نمایش وجود ندارد</h2>
          <p>هنوز پستی برای این هشتگ پیدا نکردیم.</p>
        </div>
      )}

      {!loading && posts.length > 0 && (
        <>
          <div className="hashtag-grid">
            {posts.map((post) => {
              const firstMedia = post.media[0];

              return (
                <button
                  type="button"
                  className="hashtag-post"
                  key={post.id}
                  onClick={() =>
                    navigate(`/posts/${post.id}`, {
                      state: { backgroundLocation: location },
                    })
                  }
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
                    <span
                      className="hashtag-post-indicator"
                      aria-label="چند تصویر"
                    >
                      ▧
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {error && (
            <div className="hashtag-load-more-error">
              <p>{error}</p>
              <button
                type="button"
                className="hashtag-retry-button"
                onClick={retryLoadMore}
              >
                تلاش دوباره
              </button>
            </div>
          )}

          {hasMore && (
            <div ref={observerRef} className="hashtag-observer">
              {loadingMore && (
                <span
                  className="hashtag-spinner"
                  aria-label="در حال بارگذاری"
                />
              )}
            </div>
          )}

          {!hasMore && !error && (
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
