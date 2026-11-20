import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pause,
  Play,
  Star,
  X,
} from "lucide-react";
import type { Swiper as SwiperInstance } from "swiper";
import { A11y, Autoplay, Keyboard } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import { recordStoryView } from "@/api/stories";
import type { StoryViewerProps } from "@/types/storyViewer";

const persianNumberFormat = new Intl.NumberFormat("fa-IR");

const controlClassName =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[rgba(34,29,26,0.506)] text-[#F7EFE9] transition-colors hover:bg-[rgba(34,29,26,0.72)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80";

function formatAgeLabel(publishedAt: number | undefined, fallback: string) {
  if (!publishedAt) return fallback;

  const elapsedMinutes = Math.floor(
    Math.max(0, Date.now() - publishedAt) / 60_000,
  );
  const number = persianNumberFormat;

  if (elapsedMinutes < 1) return "همین حالا";
  if (elapsedMinutes < 60) {
    return `${number.format(elapsedMinutes)} دقیقه`;
  }

  return `${number.format(Math.floor(elapsedMinutes / 60))} ساعت`;
}

function StoryViewer({
  stories,
  initialStoryIndex = 0,
  slideDurationMs = 5000,
  onClose,
}: StoryViewerProps) {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(initialStoryIndex);
  const [startSlideIndex, setStartSlideIndex] = useState(0);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);
  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);

  const currentStory = stories[currentStoryIndex];

  useEffect(() => {
    setCurrentStoryIndex(
      Math.min(Math.max(initialStoryIndex, 0), Math.max(stories.length - 1, 0)),
    );
  }, [initialStoryIndex, stories.length]);

  useEffect(() => {
    setActiveSlideIndex(startSlideIndex);
    setProgress(0);
    setIsPaused(false);
    setIsCaptionExpanded(false);
  }, [currentStory?.id, startSlideIndex]);

  useEffect(() => {
    if (!swiper || swiper.destroyed) return;

    if (isPaused) {
      swiper.autoplay.pause();
    } else {
      swiper.autoplay.resume();
    }
  }, [isPaused, swiper, currentStory?.id]);

  const currentSlide = currentStory?.slides[activeSlideIndex] ??
    currentStory?.slides[startSlideIndex] ??
    currentStory?.slides[0];

  useEffect(() => {
    if (!currentStory || currentStory.isOwnStory || !currentSlide) return;

    const storyId = Number(currentSlide.id);
    if (!Number.isSafeInteger(storyId)) return;

    void recordStoryView(storyId).catch(() => {});
  }, [currentStory?.id, currentStory?.isOwnStory, currentSlide?.id]);

  if (!currentStory || stories.length === 0) {
    return null;
  }

  if (!currentSlide) return null;

  const caption = (currentSlide.caption ?? "").trim();
  const isCloseFriends = currentSlide.isCloseFriends ?? false;
  const viewersCount = currentSlide.viewersCount ?? 0;
  const ageLabel = formatAgeLabel(
    currentSlide.publishedAt,
    currentSlide.ageLabel ?? currentStory.ageLabel,
  );
  const captionCharacters = Array.from(caption);
  const hasLongCaption = captionCharacters.length > 100;
  const captionPreview = hasLongCaption
    ? `${captionCharacters.slice(0, 100).join("")}...`
    : caption;

  function showStory(index: number, slideIndex = 0) {
    const nextStory = stories[index];
    if (!nextStory) return;

    setStartSlideIndex(slideIndex);
    setCurrentStoryIndex(index);
    setActiveSlideIndex(slideIndex);
    setProgress(0);
    setIsPaused(false);
    setIsCaptionExpanded(false);
    setSwiper(null);
  }

  function goToNextSlide(instance = swiper) {
    if (!instance || instance.destroyed) return;

    if (!instance.isEnd) {
      instance.slideNext();
      return;
    }

    if (currentStoryIndex < stories.length - 1) {
      showStory(currentStoryIndex + 1);
    } else {
      onClose();
    }
  }

  function goToPreviousSlide() {
    if (!swiper || swiper.destroyed) return;

    if (!swiper.isBeginning) {
      swiper.slidePrev();
      return;
    }

    if (currentStoryIndex > 0) {
      const previousStory = stories[currentStoryIndex - 1];
      showStory(currentStoryIndex - 1, previousStory.slides.length - 1);
    }
  }

  return (
    <main
      className="flex min-h-dvh w-full items-center justify-center overflow-hidden bg-[#0B0B0D] p-4"
      aria-label="نمایش استوری"
    >
      <div className="relative flex items-center gap-6 max-sm:gap-0" dir="ltr">
        <button
          type="button"
          className={`${controlClassName} max-sm:absolute max-sm:left-2 max-sm:z-20`}
          onClick={() => goToNextSlide()}
          aria-label="رفتن به اسلاید بعدی استوری"
          title="استوری بعدی"
        >
          <ChevronLeft aria-hidden="true" size={22} strokeWidth={1.75} />
        </button>

        <section
          className="relative isolate aspect-[420/746] w-[min(420px,calc(100vw-32px))] overflow-hidden rounded-[20px] bg-[#100E0D]"
          style={{
            width:
              "min(420px, calc(100vw - 32px), calc((100dvh - 32px) * 0.563))",
          }}
          aria-label={`استوری‌های ${currentStory.authorName}`}
          dir="rtl"
        >
          <Swiper
            key={`${currentStory.id}-${startSlideIndex}`}
            dir="rtl"
            className="absolute inset-0 h-full w-full"
            style={{ position: "absolute", inset: 0 }}
            modules={[A11y, Autoplay, Keyboard]}
            slidesPerView={1}
            speed={220}
            initialSlide={startSlideIndex}
            autoplay={{
              delay: slideDurationMs,
              disableOnInteraction: false,
              stopOnLastSlide: false,
            }}
            keyboard={{ enabled: true, onlyInViewport: true }}
            onSwiper={setSwiper}
            onSlideChange={(instance) => {
              setActiveSlideIndex(instance.realIndex);
              setProgress(0);
              setIsCaptionExpanded(false);
            }}
            onAutoplay={(instance) => {
              if (instance.isEnd) goToNextSlide(instance);
            }}
            onAutoplayTimeLeft={(_instance, _timeLeft, remainingRatio) => {
              setProgress(Math.max(0, Math.min(1, 1 - remainingRatio)));
            }}
          >
            {currentStory.slides.map((slide) => (
              <SwiperSlide key={slide.id}>
                <img
                  src={slide.imageUrl}
                  alt={slide.alt}
                  className="h-full w-full select-none object-cover"
                  draggable={false}
                />
              </SwiperSlide>
            ))}
          </Swiper>

          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col">
            <header className="flex h-[57px] shrink-0 flex-col gap-[10px] px-3 pt-3">
              <div
                className="flex h-[3px] w-full flex-row gap-1"
                dir="rtl"
                aria-label={`اسلاید ${activeSlideIndex + 1} از ${currentStory.slides.length}`}
              >
                {currentStory.slides.map((slide, index) => {
                  const fill =
                    index < activeSlideIndex
                      ? 1
                      : index === activeSlideIndex
                        ? progress
                        : 0;

                  return (
                    <span
                      key={slide.id}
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

              <div className="flex h-8 w-full items-center gap-2" dir="ltr">
                <div className="pointer-events-auto flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    className={`${controlClassName} !h-8 !w-8`}
                    onClick={onClose}
                    aria-label="بستن استوری"
                    title="بستن"
                  >
                    <X aria-hidden="true" size={18} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={`${controlClassName} !h-8 !w-8`}
                    onClick={() => setIsPaused((paused) => !paused)}
                    aria-label={isPaused ? "ادامه‌ی پخش استوری" : "مکث استوری"}
                    title={isPaused ? "ادامه" : "مکث"}
                    aria-pressed={isPaused}
                  >
                    {isPaused ? (
                      <Play aria-hidden="true" size={18} strokeWidth={1.75} />
                    ) : (
                      <Pause aria-hidden="true" size={18} strokeWidth={1.75} />
                    )}
                  </button>
                </div>

                <div className="min-w-0 flex-1" />

                <div
                  className="flex h-8 min-w-0 shrink-0 items-center gap-2 text-white"
                  dir="ltr"
                >
                  {isCloseFriends && (
                    <span
                      className="flex h-[22px] items-center gap-1 rounded-full bg-[#E7F7EE] px-2 text-[#0B7A3A]"
                      dir="rtl"
                    >
                      <span className="text-[11px] font-bold leading-[14px]">
                        جمع صمیمی
                      </span>
                      <Star
                        aria-hidden="true"
                        className="shrink-0"
                        size={12}
                        strokeWidth={1.75}
                      />
                    </span>
                  )}

                  <span className="whitespace-nowrap text-xs leading-[18px] text-white/75">
                    {ageLabel}
                  </span>
                  <span className="max-w-24 truncate whitespace-nowrap text-[13px] font-semibold leading-5">
                    {currentStory.authorName}
                  </span>
                  <img
                    src={currentStory.avatarUrl}
                    alt=""
                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                  />
                </div>
              </div>
            </header>

            <div className="min-h-0 flex-1" />

            {(caption || currentStory.isOwnStory) && (
              <footer
                className="pointer-events-none absolute inset-x-3 bottom-4 z-10 flex min-h-9 items-end justify-between gap-2"
                dir="ltr"
              >
                <div className="min-w-0 flex-1">
                  {caption &&
                    (hasLongCaption ? (
                      <button
                        type="button"
                        className="pointer-events-auto block max-w-full text-right text-[13px] leading-5 text-white drop-shadow"
                        onClick={() => setIsCaptionExpanded(true)}
                        aria-expanded={isCaptionExpanded}
                        aria-label="نمایش کامل کپشن استوری"
                        dir="rtl"
                      >
                        {captionPreview}
                      </button>
                    ) : (
                      <p
                        className="pointer-events-auto text-right text-[13px] leading-5 text-white drop-shadow"
                        dir="rtl"
                      >
                        {caption}
                      </p>
                    ))}
                </div>

                {currentStory.isOwnStory && (
                  <div
                    className="pointer-events-auto flex h-9 shrink-0 items-center gap-[6px] rounded-full bg-[rgba(34,29,26,0.506)] px-[14px] text-white"
                    aria-label={`${viewersCount ?? 0} بیننده`}
                    dir="rtl"
                  >
                    <span className="whitespace-nowrap text-[13px] font-semibold leading-5">
                      {viewersCount ?? 0} بیننده
                    </span>
                    <Eye
                      aria-hidden="true"
                      className="shrink-0"
                      size={16}
                      strokeWidth={1.75}
                    />
                  </div>
                )}
              </footer>
            )}

            {isCaptionExpanded && hasLongCaption && (
              <div
                className="pointer-events-auto absolute inset-x-3 bottom-[68px] z-20 max-h-[48%] overflow-y-auto rounded-xl bg-black/65 p-3 text-right text-[13px] leading-6 text-white shadow-lg"
                dir="rtl"
              >
                <p className="whitespace-pre-wrap break-words">{caption}</p>
                <button
                  type="button"
                  className="mt-2 font-semibold text-white/80 underline underline-offset-2"
                  onClick={() => setIsCaptionExpanded(false)}
                  aria-label="بستن کپشن کامل"
                >
                  نمایش کمتر
                </button>
              </div>
            )}
          </div>
        </section>

        <button
          type="button"
          className={`${controlClassName} max-sm:absolute max-sm:right-2 max-sm:z-20`}
          onClick={goToPreviousSlide}
          aria-label="رفتن به اسلاید قبلی استوری"
          title="استوری قبلی"
        >
          <ChevronRight aria-hidden="true" size={22} strokeWidth={1.75} />
        </button>
      </div>
    </main>
  );
}

export default StoryViewer;
