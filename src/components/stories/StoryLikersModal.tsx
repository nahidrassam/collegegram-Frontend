import { useCallback, useEffect, useState } from "react";
import { X } from "lucide-react";
import { getStoryLikers, storyUrl } from "@/api/stories";
import type { StoryLiker } from "@/types/story";
import unknownFace from "@/assets/unknown-face.jpg";

const PAGE_SIZE = 20;
const numberFormatter = new Intl.NumberFormat("fa-IR");

interface StoryLikersModalProps {
  storyId: number;
  onClose: () => void;
}

export function StoryLikersModal({
  storyId,
  onClose,
}: StoryLikersModalProps) {
  const [likers, setLikers] = useState<StoryLiker[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let isCurrent = true;

    getStoryLikers(storyId, 1, PAGE_SIZE)
      .then((data) => {
        if (!isCurrent) return;
        setLikers(data.likers);
        setTotalCount(data.totalCount);
      })
      .catch((loadError: unknown) => {
        if (!isCurrent) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "دریافت پسندها با خطا مواجه شد.",
        );
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [storyId]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const loadMore = useCallback(async () => {
    if (isLoadingMore) return;

    const nextPage = page + 1;
    setIsLoadingMore(true);
    setError("");

    try {
      const data = await getStoryLikers(storyId, nextPage, PAGE_SIZE);
      setLikers((previous) => {
        const seen = new Set(previous.map((liker) => liker.userId));
        return [
          ...previous,
          ...data.likers.filter((liker) => !seen.has(liker.userId)),
        ];
      });
      setTotalCount(data.totalCount);
      setPage(nextPage);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "دریافت پسندها با خطا مواجه شد.",
      );
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, page, storyId]);

  const hasMore = likers.length < totalCount;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label="پسندهای استوری"
      dir="rtl"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="بستن فهرست پسندها"
        className="absolute inset-0 cursor-default bg-black/60"
      />

      <div className="relative z-10 flex max-h-[72dvh] w-full max-w-[420px] flex-col overflow-hidden rounded-t-2xl bg-[#1A1715] text-white shadow-2xl sm:rounded-2xl">
        <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold">پسندها</h2>
            {totalCount > 0 && (
              <span className="text-[13px] text-white/60">
                {numberFormatter.format(totalCount)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن فهرست پسندها"
            className="grid size-8 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="scrollbar-hide min-h-0 flex-1 overflow-y-auto px-2 py-2">
          {isLoading ? (
            <p className="py-8 text-center text-[13px] text-white/60">
              در حال دریافت پسندها...
            </p>
          ) : likers.length === 0 ? (
            <p
              className="py-8 text-center text-[13px] text-white/60"
              role={error ? "alert" : undefined}
            >
              {error || "هنوز کسی این استوری را نپسندیده است."}
            </p>
          ) : (
            <ul className="flex flex-col">
              {likers.map((liker) => (
                <li
                  key={liker.userId}
                  className="flex items-center gap-3 rounded-xl px-2 py-2"
                >
                  <img
                    src={storyUrl(liker.profile_pic) || unknownFace}
                    alt=""
                    className="size-10 shrink-0 rounded-full object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">
                      {liker.display_name || liker.user_name}
                    </p>
                    <p className="truncate text-[12px] text-white/55" dir="ltr">
                      @{liker.user_name}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {error && likers.length > 0 && (
            <p className="px-2 py-2 text-center text-[12px] text-[#FF8A65]">
              {error}
            </p>
          )}
        </div>

        {hasMore && !isLoading && (
          <div className="border-t border-white/10 p-3">
            <button
              type="button"
              onClick={loadMore}
              disabled={isLoadingMore}
              className="w-full rounded-full bg-white/10 py-2 text-[13px] font-semibold text-white transition hover:bg-white/15 disabled:cursor-wait disabled:opacity-50"
            >
              {isLoadingMore ? "در حال بارگذاری..." : "بیشتر"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default StoryLikersModal;
