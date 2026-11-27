import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Pause,
  Play,
  Send,
  Star,
  X,
} from "lucide-react";
import {
  likeStory,
  replyToStory,
  recordStoryView,
  storyUrl,
  unlikeStory,
} from "@/api/stories";
import { cn } from "@/lib/utils";
import { formatRelativeTime } from "@/lib/feed";
import type { StoryFeedGroup, StoryLikeState } from "@/types/story";
import type {
  StoryGroup as LegacyStoryGroup,
  StoryViewerProps as LegacyStoryViewerProps,
} from "@/types/storyViewer";
import unknownFace from "@/assets/unknown-face.jpg";
import StoryLikersModal from "./StoryLikersModal";

const SLIDE_DURATION_MS = 5000;
const TICK_MS = 100;

export interface StoryFeedViewerProps {
  groups: StoryFeedGroup[];
  initialGroupIndex?: number;
  initialSlideIndex?: number;
  slideDurationMs?: number;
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
  slideDurationMs = SLIDE_DURATION_MS,
  onClose,
}: StoryFeedViewerProps) {
  const [groupIndex, setGroupIndex] = useState(initialGroupIndex);
  const [slideIndex, setSlideIndex] = useState(initialSlideIndex);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const [likeStates, setLikeStates] = useState<Record<number, StoryLikeState>>(
    {},
  );
  const [pendingLikes, setPendingLikes] = useState<Record<number, boolean>>({});
  const [likersStoryId, setLikersStoryId] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replyFocused, setReplyFocused] = useState(false);
  const [replySending, setReplySending] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const viewedRef = useRef<Set<number>>(new Set());
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const orderedGroups = useMemo(
    () =>
      groups.map((item) => ({
        ...item,
        stories: [...item.stories].sort(
          (first, second) =>
            Date.parse(second.createdAt) - Date.parse(first.createdAt),
        ),
      })),
    [groups],
  );

  const group = orderedGroups[groupIndex];
  const story = group?.stories[slideIndex];
  const mediaUrl = story ? storyUrl(story.mediaUrl) : undefined;
  const currentLike = useMemo<StoryLikeState | null>(() => {
    if (!story) return null;

    return (
      likeStates[story.id] ?? {
        likeCount: story.likeCount ?? 0,
        isLiked: story.isLiked ?? false,
      }
    );
  }, [likeStates, story]);
  const isInteracting = replyFocused || likersStoryId !== null;
  const isPaused = paused || isInteracting;

  useEffect(() => {
    setGroupIndex(
      Math.min(Math.max(initialGroupIndex, 0), Math.max(groups.length - 1, 0)),
    );
    setSlideIndex(Math.max(initialSlideIndex, 0));
  }, [groups.length, initialGroupIndex, initialSlideIndex]);

  useEffect(() => {
    if (groups.length === 0) onClose();
  }, [groups.length, onClose]);

  useEffect(() => {
    if (!group || !story || group.isOwnStory || story.id <= 0) return;
    if (viewedRef.current.has(story.id)) return;

    viewedRef.current.add(story.id);
    void recordStoryView(story.id).catch(() => {});
  }, [group?.isOwnStory, story?.id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPaused) {
      video.pause();
    } else {
      void video.play().catch(() => {});
    }
  }, [isPaused, story?.id]);

  const goNext = useCallback(() => {
    setReplyText("");

    const currentGroup = orderedGroups[groupIndex];
    if (!currentGroup) {
      onClose();
      return;
    }

    if (slideIndex < currentGroup.stories.length - 1) {
      setSlideIndex((index) => index + 1);
    } else if (groupIndex < orderedGroups.length - 1) {
      setGroupIndex((index) => index + 1);
      setSlideIndex(0);
    } else {
      onClose();
    }
  }, [orderedGroups, groupIndex, slideIndex, onClose]);

  const goPrev = useCallback(() => {
    setReplyText("");

    if (slideIndex > 0) {
      setSlideIndex((index) => index - 1);
    } else if (groupIndex > 0) {
      const previousGroup = orderedGroups[groupIndex - 1];
      setGroupIndex((index) => index - 1);
      setSlideIndex(Math.max(0, previousGroup.stories.length - 1));
    }
  }, [orderedGroups, groupIndex, slideIndex]);

  const handleReplySubmit = useCallback(async () => {
    const text = replyText.trim();
    if (
      !story ||
      !text ||
      group.isOwnStory ||
      story.id <= 0 ||
      replySending
    ) {
      return;
    }

    setReplySending(true);
    try {
      await replyToStory(story.id, text);
      setReplyText("");
      setToast(`پاسخ تو برای ${displayName(group)} فرستاده شد.`);
    } catch (error) {
      setToast(
        error instanceof Error
          ? error.message
          : "ارسال پاسخ ناموفق بود. دوباره تلاش کن.",
      );
    } finally {
      setReplySending(false);
    }
  }, [group, replySending, replyText, story]);

  const handleLikeToggle = useCallback(async () => {
    if (!story || !currentLike) return;

    if (group?.isOwnStory) {
      setLikersStoryId(story.id);
      return;
    }

    if (story.id <= 0 || pendingLikes[story.id]) return;

    const previous = currentLike;
    const optimistic: StoryLikeState = {
      likeCount: Math.max(0, previous.likeCount + (previous.isLiked ? -1 : 1)),
      isLiked: !previous.isLiked,
    };

    setLikeStates((state) => ({ ...state, [story.id]: optimistic }));
    setPendingLikes((state) => ({ ...state, [story.id]: true }));

    try {
      const result = previous.isLiked
        ? await unlikeStory(story.id)
        : await likeStory(story.id);
      setLikeStates((state) => ({ ...state, [story.id]: result }));
    } catch {
      setLikeStates((state) => ({ ...state, [story.id]: previous }));
      setToast("ثبت پسند ناموفق بود. دوباره تلاش کن.");
    } finally {
      setPendingLikes((state) => {
        const next = { ...state };
        delete next[story.id];
        return next;
      });
    }
  }, [currentLike, group?.isOwnStory, pendingLikes, story]);

  useEffect(() => {
    if (isPaused || !story) return;
    setProgress(0);
    setCaptionExpanded(false);

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      if (elapsed >= slideDurationMs) {
        window.clearInterval(timer);
        goNext();
      } else {
        setProgress(elapsed / slideDurationMs);
      }
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [groupIndex, slideIndex, isPaused, story, slideDurationMs, goNext]);

  useEffect(() => {
    if (!toast) return;

    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (likersStoryId !== null) return;

      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if (isTyping) {
        if (event.key === "Escape") target.blur();
        return;
      }

      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowLeft") goNext();
      else if (event.key === "ArrowRight") goPrev();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, onClose, likersStoryId]);

  if (!group || !story) return null;

  const caption = story.type === "TEXT" ? "" : (story.text ?? "").trim();
  const captionCharacters = Array.from(caption);
  const hasLongCaption = captionCharacters.length > 100;
  const captionPreview = hasLongCaption
    ? `${captionCharacters.slice(0, 100).join("")}...`
    : caption;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0B0B0D] p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={`استوری‌های ${displayName(group)}`}
      dir="ltr"
    >
      <button
        type="button"
        onClick={goNext}
        aria-label="استوری بعدی"
        className="pointer-events-auto absolute left-2 top-1/2 z-[70] grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition hover:bg-black/70 sm:left-4"
      >
        <ChevronLeft className="size-5" />
      </button>

      <button
        type="button"
        onClick={goPrev}
        aria-label="استوری قبلی"
        className="pointer-events-auto absolute right-2 top-1/2 z-[70] grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/50 text-white transition hover:bg-black/70 sm:right-4"
      >
        <ChevronRight className="size-5" />
      </button>

      <section
        className="relative isolate aspect-[9/16] max-h-full w-full max-w-[min(400px,calc(100dvh*0.55))] overflow-hidden rounded-2xl bg-[#100E0D]"
        aria-label={`استوری‌های ${displayName(group)}`}
        dir="rtl"
      >
        {story.type === "TEXT" || !mediaUrl ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#3B2F2A] to-[#141210] p-6">
            <p className="max-h-full overflow-y-auto whitespace-pre-wrap text-center text-[20px] leading-9 text-white">
              {story.text}
            </p>
          </div>
        ) : story.type === "VIDEO" ? (
          <video
            key={story.id}
            ref={videoRef}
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

        <button
          type="button"
          onClick={goNext}
          aria-label="استوری بعدی"
          className="absolute inset-y-0 left-0 z-10 w-1/3 cursor-pointer"
        />
        <button
          type="button"
          onClick={goPrev}
          aria-label="استوری قبلی"
          className="absolute inset-y-0 right-0 z-10 w-1/3 cursor-pointer"
        />
        <button
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? "ادامه‌ی پخش" : "مکث"}
          className="absolute inset-y-0 left-1/3 right-1/3 z-10 cursor-pointer"
        />

        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col">
          <header className="flex flex-col gap-2.5 px-3 pt-3">
            <div className="flex h-[3px] w-full gap-1" dir="rtl">
              {group.stories.map((item, index) => {
                const fill =
                  index < slideIndex ? 1 : index === slideIndex ? progress : 0;
                return (
                  <span
                    key={item.id}
                    className="h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-white/35"
                  >
                    <span
                      className="block h-full rounded-full bg-white transition-[width] duration-100"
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
                  onClick={() => setPaused((value) => !value)}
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
                <span dir="rtl" className="whitespace-nowrap text-xs text-white/75">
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

          <div
            className="pointer-events-none absolute inset-x-3 bottom-3 z-30 flex flex-col gap-3"
            dir="rtl"
          >
            {(caption || group.isOwnStory) && (
              <div className="flex flex-row-reverse items-end gap-3" dir="ltr">
                {group.isOwnStory && (
                  <div
                    className="pointer-events-auto mr-px flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-black/40 px-3.5 text-white"
                    aria-label={`${story.viewersCount} بیننده`}
                    dir="ltr"
                  >
                    <span className="whitespace-nowrap text-[13px] font-semibold">
                      {story.viewersCount} بیننده
                    </span>
                    <Eye className="size-4" />
                  </div>
                )}

                <div
                  className="pointer-events-auto min-w-0 flex-1 text-right"
                  dir="rtl"
                >
                  {caption &&
                    !captionExpanded &&
                    (hasLongCaption ? (
                      <button
                        type="button"
                        onClick={() => setCaptionExpanded(true)}
                        aria-expanded={captionExpanded}
                        className="block max-w-full break-words text-right text-[13px] leading-5 text-white drop-shadow"
                      >
                        {captionPreview}
                      </button>
                    ) : (
                      <p className="break-words text-right text-[13px] leading-5 text-white drop-shadow">
                        {caption}
                      </p>
                    ))}
                </div>
              </div>
            )}

            <div
              className="pointer-events-auto flex items-center gap-2.5"
              dir="rtl"
            >
              <div className="flex h-11 min-w-0 flex-1 items-center rounded-full border border-white/60 bg-[rgba(34,29,26,0.23)] px-4 backdrop-blur-sm">
                <input
                  type="text"
                  value={replyText}
                  disabled={replySending || group.isOwnStory}
                  onChange={(event) => setReplyText(event.target.value)}
                  onFocus={() => setReplyFocused(true)}
                  onBlur={() => setReplyFocused(false)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleReplySubmit();
                    }
                  }}
                  placeholder={`پاسخ به ${displayName(group)}…`}
                  aria-label={`پاسخ به ${displayName(group)}`}
                  dir="rtl"
                  className="h-full w-full bg-transparent text-[13px] text-[rgba(255,255,255,0.85)] outline-none placeholder:text-[rgba(255,255,255,0.85)]"
                />
              </div>

              <button
                type="button"
                onClick={handleLikeToggle}
                disabled={pendingLikes[story.id] === true}
                aria-label={
                  group.isOwnStory
                    ? `${currentLike?.likeCount ?? 0} پسند؛ دیدن فهرست پسندها`
                    : currentLike?.isLiked
                      ? "برداشتن پسند"
                      : "پسندیدن استوری"
                }
                aria-pressed={
                  group.isOwnStory ? undefined : (currentLike?.isLiked ?? false)
                }
                className={cn(
                  "relative grid size-10 shrink-0 place-items-center rounded-full bg-[rgba(34,29,26,0.506)] text-white transition active:scale-90 disabled:cursor-wait",
                  currentLike?.isLiked && "text-[#FF3B5C]",
                )}
              >
                <Heart
                  className={cn(
                    "size-5 transition-transform",
                    currentLike?.isLiked && "scale-110 fill-current",
                  )}
                />
                {group.isOwnStory && (currentLike?.likeCount ?? 0) > 0 && (
                  <span className="absolute -right-1 -top-1 grid min-w-4 place-items-center rounded-full bg-white px-1 text-[10px] font-bold leading-4 text-[#1A1715]">
                    {currentLike?.likeCount}
                  </span>
                )}
              </button>

              {replyText.trim() && (
                <button
                  type="button"
                  onClick={handleReplySubmit}
                  disabled={replySending || group.isOwnStory}
                  aria-label="ارسال پاسخ"
                  className="grid size-10 shrink-0 place-items-center rounded-full bg-[rgba(34,29,26,0.506)] text-white transition active:scale-90 disabled:cursor-wait disabled:opacity-60"
                >
                  <Send className="size-5" />
                </button>
              )}
            </div>
          </div>

          {captionExpanded && hasLongCaption && (
            <div className="pointer-events-auto absolute inset-x-4 bottom-28 z-30 max-h-[48%] overflow-y-auto rounded-xl bg-black/65 p-3 text-right text-[13px] leading-6 text-white shadow-lg">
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

          {toast && (
            <div
              className="pointer-events-none absolute inset-x-4 bottom-24 z-40 flex justify-center"
              role="status"
              aria-live="polite"
            >
              <p className="max-w-full rounded-2xl bg-[rgba(34,29,26,0.8648)] px-4 py-2.5 text-center text-[13px] font-bold text-white shadow-[0_8px_24px_rgba(0,0,0,0.35)]">
                {toast}
              </p>
            </div>
          )}
        </div>
      </section>

      {likersStoryId !== null && (
        <StoryLikersModal
          key={likersStoryId}
          storyId={likersStoryId}
          onClose={() => setLikersStoryId(null)}
        />
      )}
    </div>
  );
}

function toFeedGroups(groups: LegacyStoryGroup[]): StoryFeedGroup[] {
  return groups.map((group, groupIndex) => ({
    author: {
      id: Number(group.authorId ?? group.id) || groupIndex + 1,
      user_name: group.authorName,
      display_name: group.authorName,
      profile_pic: group.avatarUrl || null,
    },
    isOwnStory: group.isOwnStory ?? false,
    stories: group.slides.map((slide, slideIndex) => {
      const publishedAt = slide.publishedAt ?? Date.now();
      const parsedId = Number(slide.id);
      return {
        id:
          Number.isSafeInteger(parsedId) && parsedId > 0
            ? parsedId
            : -(groupIndex * 1000 + slideIndex + 1),
        type: "IMAGE" as const,
        mediaUrl: slide.imageUrl || null,
        text: slide.caption ?? null,
        isCloseFriends: slide.isCloseFriends ?? false,
        createdAt: new Date(publishedAt).toISOString(),
        expiresAt: new Date(publishedAt + 24 * 60 * 60 * 1000).toISOString(),
        viewersCount: slide.viewersCount ?? 0,
        isViewed: false,
        likeCount: slide.likeCount ?? 0,
        isLiked: slide.isLiked ?? false,
      };
    }),
  }));
}

function LegacyStoryViewer({
  stories,
  initialStoryIndex = 0,
  slideDurationMs = SLIDE_DURATION_MS,
  onClose,
}: LegacyStoryViewerProps) {
  return (
    <StoryViewer
      groups={toFeedGroups(stories)}
      initialGroupIndex={initialStoryIndex}
      onClose={onClose}
      slideDurationMs={slideDurationMs}
    />
  );
}

export default LegacyStoryViewer;
