
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { Search, Image, Images } from "lucide-react";
import { getExplore } from "@/api/explore";
import type {
  ExploreData,
  ExploreFilter,
  ExplorePeopleData,
  ExplorePostsData,
  ExploreHashtagsData,
} from "@/types/explore";
import unknownFace from "@/assets/unknown-face.jpg";
import { useIsMobile } from "@/hooks/use-mobile";

const filters: { label: string; value: ExploreFilter }[] = [
  { label: "همه", value: "all" },
  { label: "افراد", value: "people" },
  { label: "هشتگ‌ها", value: "hashtags" },
];

export default function ExplorePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobile = useIsMobile();

  const [filter, setFilter] = useState<ExploreFilter>("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [data, setData] = useState<ExploreData | null>(null);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const observerTarget = useRef<HTMLDivElement | null>(null);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let isActive = true;

    async function fetchExplore() {
      setLoading(true);
      setError(null);
      setData(null);
      setNextCursor(null);
      setHasMore(false);
      loadingMoreRef.current = false;

      try {
        const response = await getExplore(
          9,
          undefined,
          debouncedSearch || undefined,
          filter,
        );

        if (!isActive) return;

        setData(response.data);
        setNextCursor(response.data.pagination.nextCursor);
        setHasMore(response.data.pagination.hasMore);
      } catch (err) {
        if (!isActive) return;

        setError(
          err instanceof Error ? err.message : "خطا در دریافت اطلاعات",
        );
      } finally {
        if (isActive) setLoading(false);
      }
    }

    fetchExplore();

    return () => {
      isActive = false;
    };
  }, [filter, debouncedSearch, retryCount]);

  const handleLoadMore = useCallback(async () => {
    if (!nextCursor || !hasMore || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);
    setError(null);

    try {
      const response = await getExplore(
        9,
        nextCursor,
        debouncedSearch || undefined,
        filter,
      );

      setData((previousData) => {
        if (!previousData) return response.data;

        if (
          filter === "all" &&
          "posts" in previousData &&
          "posts" in response.data
        ) {
          const previous = previousData as ExplorePostsData;
          const incoming = response.data as ExplorePostsData;
          const existingIds = new Set(previous.posts.map((post) => post.id));

          return {
            ...incoming,
            posts: [
              ...previous.posts,
              ...incoming.posts.filter((post) => !existingIds.has(post.id)),
            ],
          };
        }

        if (
          filter === "people" &&
          "people" in previousData &&
          "people" in response.data
        ) {
          const previous = previousData as ExplorePeopleData;
          const incoming = response.data as ExplorePeopleData;
          const existingIds = new Set(previous.people.map((person) => person.id));

          return {
            ...incoming,
            people: [
              ...previous.people,
              ...incoming.people.filter((person) => !existingIds.has(person.id)),
            ],
          };
        }

        if (
          filter === "hashtags" &&
          "hashtags" in previousData &&
          "hashtags" in response.data
        ) {
          const previous = previousData as ExploreHashtagsData;
          const incoming = response.data as ExploreHashtagsData;
          const existingIds = new Set(previous.hashtags.map((tag) => tag.id));

          return {
            ...incoming,
            hashtags: [
              ...previous.hashtags,
              ...incoming.hashtags.filter((tag) => !existingIds.has(tag.id)),
            ],
          };
        }

        return response.data;
      });

      setNextCursor(response.data.pagination.nextCursor);
      setHasMore(response.data.pagination.hasMore);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "خطا در دریافت نتایج بیشتر",
      );
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [nextCursor, hasMore, debouncedSearch, filter]);

  useEffect(() => {
    const target = observerTarget.current;

    if (!target || !hasMore || loading || loadingMore || error) return;

    const scrollContainer = document.querySelector(
      ".explore-scroll-container",
    );

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          handleLoadMore();
        }
      },
      {
        root: scrollContainer,
        rootMargin: "300px",
      },
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, error, handleLoadMore]);

  const hasItems = data
    ? "posts" in data
      ? data.posts.length > 0
      : "people" in data
        ? data.people.length > 0
        : data.hashtags.length > 0
    : false;

  const clearSearch = () => {
    setSearch("");
    setFilter("all");
  };

  return (
    <section
      className={`explore-page ${isMobile ? "explore-page-mobile" : "explore-page-desktop"}`}
      dir="rtl"
    >
      <div className="explore-search">
        <Search className="explore-search-icon" />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="جست‌وجو"
          maxLength={100}
          aria-label="جست‌وجو در کاوش"
        />
      </div>

      <div className="explore-filters">
        {filters.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            className={`explore-filter ${
              filter === item.value ? "explore-filter-active" : ""
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <h1 className="explore-heading">برای کشف</h1>

      {loading && (
        <div className="explore-loading" aria-label="در حال بارگذاری">
          {Array.from({ length: 9 }).map((_, index) => (
            <div key={index} className="explore-skeleton" />
          ))}
        </div>
      )}

      {!loading && error && !data && (
        <div className="explore-error">
          <div className="explore-state-icon">
            <Image />
          </div>
          <h2 className="text-lg font-bold">
            کاوش بارگذاری نشد
          </h2>
          <p className="text-sm font-normal">
            یک بار دیگر تلاش کن.
          </p>
          <button
            type="button"
            onClick={() => setRetryCount((count) => count + 1)}
            className="explore-retry-button"
          >
            ادامه
          </button>
        </div>
      )}

      {!loading && !error && data && !hasItems && (
        <div className="explore-empty">
          <div className="explore-state-icon">
            <Image />
          </div>
          <h2>محتوایی برای نمایش وجود ندارد</h2>
          <p>در حال حاضر چیزی برای کاوش پیدا نکردیم.</p>
          {(search || filter !== "all") && (
            <button type="button" onClick={clearSearch}>
              پاک کردن جست‌وجو
            </button>
          )}
        </div>
      )}

      {!loading && data && (
        <>
          {filter === "all" && "posts" in data && data.posts.length > 0 && (
            <div className="explore-grid">
              {data.posts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  className="explore-post"
                  onClick={() =>
                    navigate(`/posts/${post.id}`, {
                      state: { backgroundLocation: location },
                    })
                  }
                  aria-label={post.caption || "مشاهده پست"}
                >
                  {post.media.length > 0 ? (
                    <img
                      src={post.media[0].image_url}
                      alt={post.caption || "تصویر پست"}
                      className="explore-post-image"
                      loading="lazy"
                    />
                  ) : (
                    <div className="explore-post-no-media">
                      {post.caption || "بدون تصویر"}
                    </div>
                  )}

                  {post.media.length > 1 && (
                    <div className="explore-post-indicator">
                      <Images size={20} />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {filter === "people" && "people" in data && data.people.length > 0 && (
            <div className="explore-people">
              {data.people.map((person) => (
                <button
                  key={person.id}
                  type="button"
                  className="explore-person"
                  onClick={() =>
                    navigate(`/profile/${encodeURIComponent(person.user_name)}`)
                  }
                >
                  <img
                    src={person.profile?.profile_pic || unknownFace}
                    alt=""
                    className="explore-person-image"
                  />
                  <div className="explore-person-info">
                    <span>
                      {person.profile?.display_name || person.user_name}
                    </span>
                    <span dir="ltr">@{person.user_name}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {filter === "hashtags" &&
            "hashtags" in data &&
            data.hashtags.length > 0 && (
              <div className="explore-hashtags">
                {data.hashtags.map((hashtag) => (
                  <button
                    key={hashtag.id}
                    type="button"
                    className="explore-hashtag"
                    onClick={() =>
                      navigate(`/explore/hashtags/${hashtag.id}`)
                    }
                  >
                    #{hashtag.name}
                  </button>
                ))}
              </div>
            )}
        </>
      )}

      {error && data && (
        <div className="explore-load-more-error">
          <p>بارگذاری نتایج بیشتر انجام نشد.</p>
          <button type="button" onClick={handleLoadMore}>
            ادامه
          </button>
        </div>
      )}

      {hasMore && !loading && !error && (
        <div ref={observerTarget} className="explore-observer">
          {loadingMore && <span className="explore-spinner" />}
        </div>
      )}

      {!hasMore && !loading && hasItems && !error && (
        <p className="explore-end-message">
          همه نتایج نمایش داده شدند.
        </p>
      )}
    </section>
  );
}
