import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Image } from "lucide-react";
import { cn } from "@/lib/utils";
import type { HomeFeedMedia } from "@/types/homefeed";
import { toAbsoluteUrl } from "@/lib/feed";

interface PostMediaCarouselProps {
  media: HomeFeedMedia[];
  onOpenPost: () => void;
}

export function PostMediaCarousel({
  media,
  onOpenPost,
}: PostMediaCarouselProps) {
  const [index, setIndex] = useState(0);
  const count = media.length;

  useEffect(() => {
    setIndex(0);
  }, [media]);

  const goPrev = useCallback(() => {
    setIndex((i) => (i - 1 + count) % count);
  }, [count]);

  const goNext = useCallback(() => {
    setIndex((i) => (i + 1) % count);
  }, [count]);

  if (count === 0) {
    return (
      <div className="flex aspect-square w-full items-center justify-center bg-[#0B0B0D] text-[#78716C]">
        <Image className="size-12" />
      </div>
    );
  }

  return (
    <div className="relative aspect-square w-full overflow-hidden bg-black">
      {media.map((m, i) => (
        <img
          key={m.id}
          src={toAbsoluteUrl(m.image_url)}
          alt=""
          loading={i === 0 ? "eager" : "lazy"}
          decoding="async"
          className={cn(
            "absolute inset-0 h-full w-full object-cover transition-opacity duration-300",
            i === index ? "opacity-100" : "opacity-0",
          )}
        />
      ))}

      <button
        type="button"
        onClick={onOpenPost}
        aria-label="بازکردن پست"
        className="absolute inset-0 z-[1] cursor-pointer"
      />

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label="تصویر قبلی"
            className="absolute right-2 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
          >
            <ChevronRight className="size-5" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="تصویر بعدی"
            className="absolute left-2 top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition hover:bg-black/60"
          >
            <ChevronLeft className="size-5" />
          </button>

          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5">
            {media.map((m, i) => (
              <span
                key={m.id}
                className={cn(
                  "size-1.5 rounded-full transition-colors",
                  i === index ? "bg-white" : "bg-white/50",
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
