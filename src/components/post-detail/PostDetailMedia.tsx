import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toAbsoluteUrl } from "@/lib/feed";
import type { PostDetailMedia as PostMedia } from "@/types/postDetail";

interface Props {
  media: PostMedia[];
}

export function PostDetailMedia({ media }: Props) {
  const [index, setIndex] = useState(0);
  const count = media.length;

  if (count === 0) {
    return (
      <div className="flex h-full min-h-64 items-center justify-center bg-black text-white">
        رسانه‌ای برای این پست وجود ندارد
      </div>
    );
  }

  const goPrevious = () => setIndex((current) => (current - 1 + count) % count);
  const goNext = () => setIndex((current) => (current + 1) % count);

  return (
    <div className="relative flex h-full min-h-64 items-center justify-center overflow-hidden bg-black">
      <img
        src={toAbsoluteUrl(media[index].image_url)}
        alt={`تصویر ${index + 1} از ${count}`}
        className="h-full w-full object-contain"
      />

      {count > 1 && (
        <>
          <span className="absolute right-4 top-4 rounded-full bg-black/50 px-3 py-1 text-sm text-white">
            {index + 1} / {count}
          </span>

          <button
            type="button"
            onClick={goPrevious}
            aria-label="تصویر قبلی"
            className="absolute right-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black"
          >
            <ChevronRight aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label="تصویر بعدی"
            className="absolute left-3 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-black"
          >
            <ChevronLeft aria-hidden="true" />
          </button>

          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/40 px-2 py-1">
            {media.map((item, itemIndex) => (
              <span
                key={item.id}
                className={`size-2 rounded-full ${
                  itemIndex === index ? "bg-white" : "bg-white/50"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
