import { useEffect, useRef, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { StoryDetailsStepProps } from "@/types/story";

function StoryDetailsStep({
  imageUrl,
  caption,
  onCaptionChange,
  isCloseFriends,
  onCloseFriendsChange,
}: StoryDetailsStepProps) {
  const characterCount = Array.from(caption).length;
  const [previewSize, setPreviewSize] = useState({ width: 300, height: 533 });
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      let nextPreviewSize = { width: 300, height: 533 };

      if (window.matchMedia("(max-width: 640px)").matches) {
        const scale = Math.min(
          1,
          Math.max(1, height - 48) / 533,
          Math.max(1, width - 32) / 300,
        );

        nextPreviewSize = {
          width: Math.round(300 * scale),
          height: Math.round(533 * scale),
        };
      }

      setPreviewSize((current) =>
        current.width === nextPreviewSize.width &&
        current.height === nextPreviewSize.height
          ? current
          : nextPreviewSize,
      );
    });

    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  function handleCaptionChange(value: string) {
    onCaptionChange(Array.from(value).slice(0, 500).join(""));
  }

  return (
    <div className="flex h-full min-h-0 w-full max-sm:flex-col" dir="ltr">
      <section
        className="story-details-controls-mobile flex h-[600px] w-[540px] shrink-0 flex-col gap-6 bg-white p-6 max-sm:order-2 max-sm:h-auto max-sm:w-full"
        dir="rtl"
        aria-label="توضیح و مخاطب استوری"
      >
        <div className="flex h-[132px] shrink-0 flex-col gap-2">
          <div className="flex h-5 shrink-0 items-center justify-between">
            <label
              htmlFor="story-caption"
              className="text-[13px] font-semibold leading-5 text-[#1c1917]"
            >
              توضیح
            </label>
            <span
              className="text-xs font-normal leading-[18px] text-[#70655e]"
              dir="rtl"
              aria-live="polite"
            >
              {new Intl.NumberFormat("fa-IR").format(characterCount)} از ۵۰۰
            </span>
          </div>
          <Textarea
            id="story-caption"
            value={caption}
            onChange={(event) => handleCaptionChange(event.target.value)}
            className="h-[104px] resize-none rounded-[12px] border-[#e6e2dc] bg-[#f8f7f4] px-3 py-2 text-[13px] leading-5 text-[#1c1917] focus-visible:ring-[#b94418]"
          />
        </div>

        <div className="flex h-[42px] shrink-0 items-center justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="text-[13px] font-semibold leading-[22px] text-[#1c1917]">
              فقط برای جمع صمیمی
            </span>
            <p className="text-xs font-normal leading-[18px] text-[#78716c]">
              با حلقهٔ سبز فقط برای جمع صمیمی دیده می‌شود.
            </p>
          </div>
          <Switch
            checked={isCloseFriends}
            onCheckedChange={onCloseFriendsChange}
            className="h-[26px] w-11 shrink-0"
          />
        </div>
      </section>

      <div
        ref={previewRef}
        className="story-details-preview-mobile-fit flex h-[600px] w-[420px] shrink-0 items-center justify-center overflow-hidden bg-[#100e0d] max-sm:order-1 max-sm:h-[min(600px,70dvh)] max-sm:w-full"
        aria-label="پیش‌نمایش استوری"
      >
        <img
          src={imageUrl}
          alt="پیش‌نمایش استوری"
          className="h-[533px] w-[300px] rounded-[20px] border border-white/20 object-cover max-sm:max-h-full max-sm:max-w-full"
          style={{ width: previewSize.width, height: previewSize.height }}
        />
      </div>
    </div>
  );
}

export default StoryDetailsStep;
