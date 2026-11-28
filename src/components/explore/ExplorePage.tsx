
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import {
  Search,
  Image,
  Images,
  Clock3,
  X,
  Check,
} from "lucide-react";
import {
  getExplore,
  getSearchHistory,
  saveSearchHistory,
  deleteSearchHistoryItem,
  clearSearchHistory,
  getRecentProfileVisits,
  deleteRecentProfileVisit,
  clearRecentProfileVisits,
} from "@/api/explore";
import { followRequest, unfollowRequest } from "@/api/follow";
import type {
  ExploreData,
  ExploreFilter,
  ExplorePeopleData,
  ExploreHashtagsData,
  ExploreAllData,
  ExplorePerson,
  SearchHistoryItem,
  SearchHistoryType,
} from "@/types/explore";
import unknownFace from "@/assets/unknown-face.jpg";
import { useIsMobile } from "@/hooks/use-mobile";

const filters: { label: string; value: ExploreFilter }[] = [
  { label: "همه", value: "all" },
  { label: "افراد", value: "people" },
  { label: "هشتگ‌ها", value: "hashtags" },
];

function getHistoryType(filter: ExploreFilter): SearchHistoryType {
  if (filter === "people") return "PEOPLE";
  if (filter === "hashtags") return "HASHTAGS";
  return "ALL";
}

function getExploreFilter(type: SearchHistoryType): ExploreFilter {
  if (type === "PEOPLE") return "people";
  if (type === "HASHTAGS") return "hashtags";
  return "all";
}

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

  const [showHistory, setShowHistory] = useState(true);
  const [history, setHistory] = useState<SearchHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [historyActionLoading, setHistoryActionLoading] = useState(false);

  const [recentUsers, setRecentUsers] = useState<ExplorePerson[]>([]);
  const [recentUsersLoading, setRecentUsersLoading] = useState(false);
  const [recentUsersError, setRecentUsersError] = useState<string | null>(null);

  const [followLoadingIds, setFollowLoadingIds] = useState<number[]>([]);
  const [followError, setFollowError] = useState<string | null>(null);
  const [followToast, setFollowToast] = useState<string | null>(null);

  const observerTarget = useRef<HTMLDivElement | null>(null);
  const loadingMoreRef = useRef(false);

  const showingHistory = showHistory && !search.trim();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (!followToast) return;

    const timer = setTimeout(() => {
      setFollowToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [followToast]);

  useEffect(() => {
    if (showingHistory) {
      setLoading(false);
      setError(null);
      setData(null);
      setNextCursor(null);
      setHasMore(false);
      loadingMoreRef.current = false;
      return;
    }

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
  }, [filter, debouncedSearch, retryCount, showingHistory]);

  useEffect(() => {
    if (!showingHistory) return;

    let isActive = true;

    async function fetchHistory() {
      setHistoryLoading(true);
      setHistoryError(null);

      try {
        const response = await getSearchHistory();

        if (isActive) {
          setHistory(response.history);
        }
      } catch (err) {
        if (!isActive) return;

        setHistoryError(
          err instanceof Error
            ? err.message
            : "خطا در دریافت تاریخچه جست‌وجو",
        );
      } finally {
        if (isActive) setHistoryLoading(false);
      }
    }

    fetchHistory();

    return () => {
      isActive = false;
    };
  }, [showingHistory]);

  useEffect(() => {
    if (!showingHistory) return;

    let isActive = true;

    async function fetchRecentUsers() {
      setRecentUsersLoading(true);
      setRecentUsersError(null);

      try {
        const response = await getRecentProfileVisits();

        if (isActive) {
          setRecentUsers(response.users);
        }
      } catch (err) {
        if (!isActive) return;

        setRecentUsersError(
          err instanceof Error
            ? err.message
            : "خطا در دریافت کاربران بازدیدشده",
        );
      } finally {
        if (isActive) setRecentUsersLoading(false);
      }
    }

    fetchRecentUsers();

    return () => {
      isActive = false;
    };
  }, [showingHistory]);

  const handleSaveSearch = async (
    query: string = search,
    selectedFilter: ExploreFilter = filter,
  ) => {
    const normalizedQuery = query.trim();

    if (!normalizedQuery) return;

    try {
      await saveSearchHistory(
        normalizedQuery,
        getHistoryType(selectedFilter),
      );
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "ثبت جست‌وجو در تاریخچه انجام نشد",
      );
    }
  };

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
          "people" in previousData &&
          "posts" in previousData &&
          "people" in response.data &&
          "posts" in response.data
        ) {
          const previous = previousData as ExploreAllData;
          const incoming = response.data as ExploreAllData;
          const existingIds = new Set(
            previous.posts.map((post) => post.id),
          );

          return {
            ...incoming,
            people: previous.people,
            posts: [
              ...previous.posts,
              ...incoming.posts.filter(
                (post) => !existingIds.has(post.id),
              ),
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
          const existingIds = new Set(
            previous.people.map((person) => person.id),
          );

          return {
            ...incoming,
            people: [
              ...previous.people,
              ...incoming.people.filter(
                (person) => !existingIds.has(person.id),
              ),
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
          const existingIds = new Set(
            previous.hashtags.map((tag) => tag.id),
          );

          return {
            ...incoming,
            hashtags: [
              ...previous.hashtags,
              ...incoming.hashtags.filter(
                (tag) => !existingIds.has(tag.id),
              ),
            ],
          };
        }

        return response.data;
      });

      setNextCursor(response.data.pagination.nextCursor);
      setHasMore(response.data.pagination.hasMore);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "خطا در دریافت نتایج بیشتر",
      );
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [nextCursor, hasMore, debouncedSearch, filter]);

  useEffect(() => {
    const target = observerTarget.current;

    if (
      !target ||
      !hasMore ||
      loading ||
      loadingMore ||
      error ||
      showingHistory
    ) {
      return;
    }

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
  }, [
    hasMore,
    loading,
    loadingMore,
    error,
    handleLoadMore,
    showingHistory,
  ]);

  const hasItems = data
    ? filter === "all"
      ? ("people" in data && data.people.length > 0) ||
        ("posts" in data && data.posts.length > 0)
      : filter === "people"
        ? "people" in data && data.people.length > 0
        : "hashtags" in data && data.hashtags.length > 0
    : false;

  const isPeopleEmpty =
    !loading &&
    !error &&
    !!data &&
    filter === "people" &&
    "people" in data &&
    data.people.length === 0 &&
    !hasMore;

  const updatePersonFollowStatus = (
    userId: number,
    status: ExplorePerson["followStatus"],
  ) => {
    setData((previousData) => {
      if (!previousData || !("people" in previousData)) {
        return previousData;
      }

      return {
        ...previousData,
        people: previousData.people.map((person) =>
          person.id === userId
            ? { ...person, followStatus: status }
            : person,
        ),
      };
    });
  };

  const handleFollowToggle = async (person: ExplorePerson) => {
    if (followLoadingIds.includes(person.id)) return;

    setFollowLoadingIds((previous) => [...previous, person.id]);
    setFollowError(null);
    setFollowToast(null);

    try {
      if (person.followStatus) {
        await unfollowRequest(person.id);
        updatePersonFollowStatus(person.id, null);
      } else {
        const response = await followRequest(person.id);
        const status = response.result.status;

        updatePersonFollowStatus(person.id, status);

        setFollowToast(
          status === "PENDING"
            ? "درخواست دنبال‌کردن ارسال شد."
            : "حالا این حساب را دنبال می‌کنی.",
        );
      }
    } catch (err) {
      setFollowError(
        err instanceof Error
          ? err.message
          : "تغییر وضعیت دنبال‌کردن انجام نشد",
      );
    } finally {
      setFollowLoadingIds((previous) =>
        previous.filter((id) => id !== person.id),
      );
    }
  };

  const handleDeleteHistoryItem = async (id: number) => {
    if (historyActionLoading) return;

    setHistoryActionLoading(true);
    setHistoryError(null);

    try {
      await deleteSearchHistoryItem(id);
      setHistory((previous) =>
        previous.filter((item) => item.id !== id),
      );
    } catch (err) {
      setHistoryError(
        err instanceof Error ? err.message : "حذف جست‌وجو انجام نشد",
      );
    } finally {
      setHistoryActionLoading(false);
    }
  };

  const handleDeleteRecentUser = async (userId: number) => {
    if (historyActionLoading) return;

    setHistoryActionLoading(true);
    setHistoryError(null);

    try {
      await deleteRecentProfileVisit(userId);

      setRecentUsers((previous) =>
        previous.filter((user) => user.id !== userId),
      );
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "حذف کاربر از تاریخچه بازدید انجام نشد",
      );
    } finally {
      setHistoryActionLoading(false);
    }
  };

  const handleClearHistory = async () => {
    if (
      historyActionLoading ||
      (history.length === 0 && recentUsers.length === 0)
    ) {
      return;
    }

    setHistoryActionLoading(true);
    setHistoryError(null);

    try {
      await Promise.all([
        clearSearchHistory(),
        clearRecentProfileVisits(),
      ]);

      setHistory([]);
      setRecentUsers([]);
    } catch (err) {
      setHistoryError(
        err instanceof Error
          ? err.message
          : "پاک‌کردن تاریخچه انجام نشد",
      );
    } finally {
      setHistoryActionLoading(false);
    }
  };

  const handleSelectHistory = (item: SearchHistoryItem) => {
    setFilter(getExploreFilter(item.type));
    setSearch(item.query);
    setShowHistory(false);
  };

  const clearSearch = () => {
    setSearch("");
    setFilter("all");
    setShowHistory(true);
  };

  const renderPerson = (person: ExplorePerson) => {
    const isLoading = followLoadingIds.includes(person.id);

    let followLabel = "دنبال کردن";

    if (person.followStatus === "ACCEPTED") {
      followLabel = "دنبال می‌کنید";
    } else if (person.followStatus === "PENDING") {
      followLabel = "درخواست شده";
    }

    return (
      <div key={person.id} className="explore-person">
        <button
          type="button"
          className="explore-person-profile"
          onClick={async () => {
            await handleSaveSearch(debouncedSearch);
            navigate(`/profile/${encodeURIComponent(person.user_name)}`);
          }}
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

        <button
          type="button"
          className={`explore-follow-button ${
            person.followStatus
              ? "explore-follow-button-active"
              : ""
          } ${
            person.followStatus === "PENDING"
              ? "explore-follow-button-requested"
              : ""
          }`}
          onClick={() => handleFollowToggle(person)}
          disabled={isLoading}
        >
          {isLoading ? "..." : followLabel}
        </button>
      </div>
    );
  };

  return (
    <section
      className={`explore-page ${isMobile ? "explore-page-mobile" : "explore-page-desktop"}`}
      dir="rtl"
    >
      <div className="explore-search">
        <Search className="explore-search-icon" />
        <input
          type="text"
          value={search}
          onFocus={() => {
            if (!search.trim()) setShowHistory(true);
          }}
          onChange={(event) => {
            const value = event.target.value;
            setSearch(value);
            setShowHistory(!value.trim());
          }}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setShowHistory(false);
            }

            if (event.key === "Enter") {
              event.preventDefault();
              void handleSaveSearch(search);
            }
          }}
          placeholder="جست‌وجو"
          maxLength={100}
          aria-label="جست‌وجو در کاوش"
        />
        {search && (
          <button
            type="button"
            className="explore-search-clear"
            onClick={clearSearch}
            aria-label="پاک کردن جست‌وجو"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {!showingHistory && (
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
      )}

      {showingHistory ? (
        <>
          <div className="explore-history">
            <div className="explore-history-header">
              <h2>جست‌وجوهای اخیر</h2>
              {(history.length > 0 || recentUsers.length > 0) && (
                <button
                  type="button"
                  onClick={handleClearHistory}
                  disabled={historyActionLoading}
                  className="explore-history-clear"
                >
                  پاک کردن همه
                </button>
              )}
            </div>

            {historyLoading ? (
              <div className="explore-history-message">
                در حال دریافت تاریخچه...
              </div>
            ) : historyError ? (
              <div className="explore-history-message explore-history-error">
                {historyError}
              </div>
            ) : history.length === 0 ? (
              <div className="explore-history-message">
                هنوز جست‌وجویی ثبت نشده است.
              </div>
            ) : (
              <div className="explore-history-list">
                {history.map((item) => (
                  <div key={item.id} className="explore-history-item">
                    <button
                      type="button"
                      className="explore-history-query"
                      onClick={() => handleSelectHistory(item)}
                    >
                      <Clock3 size={17} />
                      <span>{item.query}</span>
                    </button>
                    <button
                      type="button"
                      className="explore-history-delete"
                      onClick={() => handleDeleteHistoryItem(item.id)}
                      disabled={historyActionLoading}
                      aria-label="حذف جست‌وجو"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <section className="explore-people-section">
            <h2 className="explore-section-heading">
              حساب‌های کاربری
            </h2>

            {recentUsersLoading ? (
              <div className="explore-history-message">
                در حال دریافت حساب‌های بازدیدشده...
              </div>
            ) : recentUsersError ? (
              <div className="explore-history-message explore-history-error">
                {recentUsersError}
              </div>
            ) : recentUsers.length > 0 ? (
              <div className="explore-people">
                {recentUsers.map((person) => (
                  <div key={person.id} className="explore-person">
                    <button
                      type="button"
                      className="explore-person-profile"
                      onClick={() => {
                        navigate(
                          `/profile/${encodeURIComponent(person.user_name)}`,
                        );
                      }}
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

                    <button
                      type="button"
                      className="explore-history-delete"
                      onClick={() => handleDeleteRecentUser(person.id)}
                      disabled={historyActionLoading}
                      aria-label="حذف کاربر از تاریخچه بازدید"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="explore-history-message">
                هنوز پروفایلی بازدید نکرده‌اید.
              </div>
            )}
          </section>

          {historyError && (
            <p className="explore-follow-error">{historyError}</p>
          )}

          {followError && (
            <p className="explore-follow-error">{followError}</p>
          )}
        </>
      ) : (
        <>
          {!isPeopleEmpty && (
            <h1 className="explore-heading">برای کشف</h1>
          )}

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
                <Search />
              </div>
              <h2>
                {filter === "people"
                  ? "کسی پیدا نشد"
                  : filter === "hashtags"
                    ? "هشتگی پیدا نشد"
                    : "محتوایی برای نمایش وجود ندارد"}
              </h2>
              <p>
                {filter === "people"
                  ? "نام یا نام کاربری دیگری را امتحان کن."
                  : filter === "hashtags"
                    ? "عبارت دیگری را برای جست‌وجو امتحان کن."
                    : "در حال حاضر چیزی برای کاوش پیدا نکردیم."}
              </p>
              {(search || filter !== "all") && (
                <button type="button" onClick={clearSearch}>
                  پاک کردن جست‌وجو
                </button>
              )}
            </div>
          )}

          {!loading && data && (
            <>
              {filter === "all" &&
                "people" in data &&
                data.people.length > 0 && (
                  <section className="explore-people-section">
                    <h2 className="explore-section-heading">
                      افراد پیشنهادی
                    </h2>
                    <div className="explore-people">
                      {data.people.slice(0, 6).map(renderPerson)}
                    </div>
                  </section>
                )}

              {filter === "all" &&
                "posts" in data &&
                data.posts.length > 0 && (
                  <div className="explore-posts-section">
                    {data.people.length > 0 && (
                      <h2 className="explore-section-heading">
                        پست‌ها
                      </h2>
                    )}
                    <div className="explore-grid">
                      {data.posts.map((post) => (
                        <button
                          key={post.id}
                          type="button"
                          className="explore-post"
                          onClick={async () => {
                            await handleSaveSearch(debouncedSearch);
                            navigate(`/posts/${post.id}`, {
                              state: { backgroundLocation: location },
                            });
                          }}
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
                  </div>
                )}

              {filter === "people" &&
                "people" in data &&
                data.people.length > 0 && (
                  <div className="explore-people">
                    {data.people.map(renderPerson)}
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
                        onClick={async () => {
                          await handleSaveSearch(debouncedSearch);
                          navigate(`/explore/hashtags/${hashtag.id}`);
                        }}
                      >
                        #{hashtag.name}
                      </button>
                    ))}
                  </div>
                )}
            </>
          )}

          {followError && (
            <p className="explore-follow-error">{followError}</p>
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
        </>
      )}

      {followToast && (
        <div className="explore-toast" role="status" aria-live="polite">
          <Check size={17} />
          <span>{followToast}</span>
        </div>
      )}
    </section>
  );
}
