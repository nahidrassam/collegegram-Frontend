import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  Star,
  X,
} from "lucide-react";
import { recordStoryView, storyUrl } from "@/api/stories";
import { formatRelativeTime } from "@/lib/feed";
import type { StoryFeedGroup } from "@/types/story";
import unknownFace from "@/assets/unknown-face.jpg";

const SLIDE_DURATION_MS = 5000;
const TICK_MS = 100;

interface StoryViewerProps {
  groups: StoryFeedGroup[];
  initialGroupIndex?: number;
  initialSlideIndex?: number;
  onClose: () => void;
}

function displayName(group: StoryFeedGroup): string {
  return group.author.display_name || group.author.user_name;
}

function avatarUrl(group: StoryFeedGroup): string {
  return storyUrl(group.author.profile_pic) || unknownFace;
}

export function StoryViewer({
  groups,
  initialGroupIndex = 0,
  initialSlideIndex = 0,
  onClose,
}: StoryViewerProps) {
  const [groupIndex, setGroupIndex] = useState(initialGroupIndex);
  const [slideIndex, setSlideIndex] = useState(initialSlideIndex);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const viewedRef = useRef<Set<number>>(new Set());

  const group = groups[groupIndex];
  const story = group?.stories[slideIndex];

  // بستن وقتی دیگر استوری‌ای وجود ندارد
  useEffect(() => {
    if (groups.length === 0) onClose();
  }, [groups.length, onClose]);

  // ثبت بازدید برای استوری‌های دیگران (فقط یک بار برای هر استوری)
  useEffect(() => {
    if (!group || !story || group.isOwnStory) return;
    if (viewedRef.current.has(story.id)) return;
    viewedRef.current.add(story.id);
    recordStoryView(story.id).catch(() => {});
  }, [group, story]);

  const goNext = useCallback(() => {
    const currentGroup = groups[groupIndex];
    if (!currentGroup) {
      onClose();
      return;
    }
    if (slideIndex < currentGroup.stories.length - 1) {
      setSlideIndex((i) => i + 1);
    } else if (groupIndex < groups.length - 1) {
      setGroupIndex((i) => i + 1);
      setSlideIndex(0);
    } else {
      onClose();
    }
  }, [groups, groupIndex, slideIndex, onClose]);

  const goPrev = useCallback(() => {
    if (slideIndex > 0) {
      setSlideIndex((i) => i - 1);
    } else if (groupIndex > 0) {
      const prevGroup = groups[groupIndex - 1];
      setGroupIndex((i) => i - 1);
      setSlideIndex(Math.max(0, prevGroup.stories.length - 1));
    }
  }, [groups, groupIndex, slideIndex]);

  // پیشرفت و جلو رفتن خودکار
  useEffect(() => {
    if (paused || !story) return;
    setProgress(0);
    setCaptionExpanded(false);

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed >= SLIDE_DURATION_MS) {
        window.clearInterval(timer);
        goNext();
      } else {
        setProgress(elapsed / SLIDE_DURATION_MS);
      }
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [groupIndex, slideIndex, paused, story, goNext]);

  // کیبورد
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") goPrev();
      else if (event.key === "ArrowRight") goNext();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, onClose]);

  if (!group || !story) return null;

  const mediaUrl = storyUrl(story.mediaUrl);
  const caption = (story.text ?? "").trim();
  const captionChars = Array.from(caption);
  const hasLongCaption = captionChars.length > 100;
  const captionPreview = hasLongCaption
    ? `${captionChars.slice(0, 100).join("")}...`
    : caption;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0B0B0D] p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`استوری‌های ${displayName(group)}`}
      dir="ltr"
    >
      {/* دکمه‌ی قبلی */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="استوری قبلی"
        className="group absolute left-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white transition hover:bg-black/60 sm:grid"
      >
        <ChevronLeft className="size-5" />
      </button>

      {/* دکمه‌ی بعدی */}
      <button
        type="button"
        onClick={goNext}
        aria-label="استوری بعدی"
        className="group absolute right-3 top-1/2 z-20 hidden size-10 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-white transition hover:bg-black/60 sm:grid"
      >
        <ChevronRight className="size-5" />
      </button>

      <section
        className="relative isolate aspect-[9/16] max-h-full w-full max-w-[min(400px,calc(100dvh*0.55))] overflow-hidden rounded-2xl bg-[#100E0D]"
        aria-label={`استوری‌های ${displayName(group)}`}
        dir="rtl"
      >
        {/* محتوای اسلاید */}
        {story.type === "TEXT" || !mediaUrl ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#3B2F2A] to-[#141210] p-6">
            <p className="max-h-full overflow-y-auto whitespace-pre-wrap text-center text-[20px] leading-9 text-white">
              {caption}
            </p>
          </div>
        ) : story.type === "VIDEO" ? (
          <video
            key={story.id}
            src={mediaUrl}
            autoPlay
            muted
            loop
            playsInline
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <img
            key={story.id}
            src={mediaUrl}
            alt=""
            className="absolute inset-0 h-full w-full select-none object-cover"
            draggable={false}
          />
        )}

        {/* مناطق لمسی */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="استوری قبلی"
          className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-pointer"
        />
        <button
          type="button"
          onClick={goNext}
          aria-label="استوری بعدی"
          className="absolute inset-y-0 right-0 z-10 w-1/3 cursor-pointer"
        />
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? "ادامه‌ی پخش" : "مکث"}
          className="absolute inset-y-0 left-1/3 right-1/3 z-10 cursor-pointer"
        />

        {/* پوشش بالایی: نوار پیشرفت و هدر */}
        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col">
          <header className="flex flex-col gap-2.5 px-3 pt-3">
            {/* نوار پیشرفت */}
            <div className="flex h-[3px] w-full gap-1" dir="rtl">
              {group.stories.map((s, i) => {
                const fill =
                  i < slideIndex ? 1 : i === slideIndex ? progress : 0;
                return (
                  <span
                    key={s.id}
                    className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-white/35"
                  >
                    <span
                      className="block h-full rounded-full bg-white"
                      style={{ width: `${fill * 100}%` }}
                    />
                  </span>
                );
              })}
            </div>

            <div className="flex h-9 w-full items-center gap-2" dir="ltr">
              <div className="pointer-events-auto flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="بستن استوری"
                  className="grid size-8 place-items-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
                >
                  <X className="size-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                  aria-label={paused ? "ادامه‌ی پخش" : "مکث"}
                  aria-pressed={paused}
                  className="grid size-8 place-items-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
                >
                  {paused ? (
                    <Play className="size-4" />
                  ) : (
                    <Pause className="size-4" />
                  )}
                </button>
              </div>

              <div className="min-w-0 flex-1" />

              <div className="flex h-9 min-w-0 items-center gap-2 text-white">
                {story.isCloseFriends && (
                  <span className="flex h-[22px] items-center gap-1 rounded-full bg-[#E7F7EE] px-2 text-[#0B7A3A]">
                    <span className="text-[11px] font-bold leading-[14px]">
                      جمع صمیمی
                    </span>
                    <Star className="size-3" />
                  </span>
                )}

                <span className="whitespace-nowrap text-xs text-white/75">
                  {formatRelativeTime(story.createdAt)}
                </span>
                <span className="max-w-28 truncate text-[13px] font-semibold">
                  {displayName(group)}
                </span>
                <img
                  src={avatarUrl(group)}
                  alt=""
                  className="size-8 shrink-0 rounded-full object-cover"
                />
              </div>
            </div>
          </header>

          <div className="min-h-0 flex-1" />

          {/* پاورقی: کپشن و تعداد بیننده */}
          {(caption || group.isOwnStory) && (
            <footer className="pointer-events-none absolute inset-x-3 bottom-4 z-10 flex items-end justify-between gap-2">
              <div className="min-w-0 flex-1">
                {caption &&
                  (hasLongCaption ? (
                    <button
                      type="button"
                      onClick={() => setCaptionExpanded(true)}
                      aria-expanded={captionExpanded}
                      className="pointer-events-auto block max-w-full text-right text-[13px] leading-5 text-white drop-shadow"
                    >
                      {captionExpanded ? caption : captionPreview}
                    </button>
                  ) : (
                    <p className="pointer-events-auto text-right text-[13px] leading-5 text-white drop-shadow">
                      {caption}
                    </p>
                  ))}
              </div>

              {group.isOwnStory && (
                <div className="pointer-events-auto flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-black/40 px-3.5 text-white">
                  <span className="whitespace-nowrap text-[13px] font-semibold">
                    {story.viewersCount} بیننده
                  </span>
                  <Eye className="size-4" />
                </div>
              )}
            </footer>
          )}

          {captionExpanded && hasLongCaption && (
            <div className="pointer-events-auto absolute inset-x-3 bottom-16 z-30 max-h-[48%] overflow-y-auto rounded-xl bg-black/65 p-3 text-right text-[13px] leading-6 text-white shadow-lg">
              <p className="whitespace-pre-wrap break-words">{caption}</p>
              <button
                type="button"
                onClick={() => setCaptionExpanded(false)}
                className="mt-2 font-semibold text-white/80 underline underline-offset-2"
              >
                نمایش کمتر
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default StoryViewer;
