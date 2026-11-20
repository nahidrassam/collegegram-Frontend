import Cropper, { type Area } from "react-easy-crop";
import { Move, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { StoryCropStepProps } from "@/types/story";

function StoryCropStep({
  imageUrl,
  crop,
  onCropChange,
  onCropComplete,
}: StoryCropStepProps) {
  const zoom = 1;
  const [isFullscreenSelected, setIsFullscreenSelected] = useState(false);
  const [cropSize, setCropSize] = useState({ width: 300, height: 533 });
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const preview = previewRef.current;
    if (!preview) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      let nextCropSize = { width: 300, height: 533 };

      if (window.matchMedia("(max-width: 640px)").matches) {
        const scale = Math.min(
          1,
          Math.max(1, height - 48) / 533,
          Math.max(1, width - 32) / 300,
        );

        nextCropSize = {
          width: Math.round(300 * scale),
          height: Math.round(533 * scale),
        };
      }

      setCropSize((current) =>
        current.width === nextCropSize.width &&
        current.height === nextCropSize.height
          ? current
          : nextCropSize,
      );
    });

    observer.observe(preview);
    return () => observer.disconnect();
  }, []);

  function handleCropComplete(_: Area, croppedAreaPixels: Area) {
    onCropComplete(croppedAreaPixels);
  }

  function handleReset() {
    onCropChange({ x: 0, y: 0 });
  }

  function handleSelectFullscreen() {
    setIsFullscreenSelected(true);
    onCropChange(crop);
  }

  return (
    <div className="flex h-full min-h-0 w-full max-sm:flex-col" dir="ltr">
      <section
        className="story-crop-controls-mobile flex h-[600px] w-[540px] shrink-0 flex-col gap-5 bg-white p-6 max-sm:order-2 max-sm:h-auto max-sm:w-full"
        dir="rtl"
        aria-label="تنظیم برش استوری"
      >
        <div className="flex h-[34px] shrink-0 items-center justify-between">
          <span className="text-[13px] font-semibold leading-5 text-[#1c1917]">
            برش
          </span>
          <button
            type="button"
            aria-pressed={isFullscreenSelected}
            onClick={handleSelectFullscreen}
            className={`flex h-[34px] w-[118px] items-center justify-center gap-[6px] rounded-full border px-[14px] text-[13px] font-semibold leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b94418] focus-visible:ring-offset-2 ${
              isFullscreenSelected
                ? "border-[#b94418] bg-[#f9dccf] text-[#b94418]"
                : "border-[#ebe9e4] bg-[#f8f7f4] text-[#1c1917]"
            }`}
          >
            ۹:۱۶ · تمام‌صفحه
          </button>
        </div>

        <div className="flex h-[18px] shrink-0 items-center gap-1 text-xs font-normal leading-[18px] text-[#70655e]">
          <Move aria-hidden="true" size={16} strokeWidth={1.8} />
          <p>تصویر را داخل کادر بکش تا بخش دلخواه دیده شود.</p>
        </div>

        <div className="flex h-9 shrink-0 items-center">
          <button
            type="button"
            onClick={handleReset}
            className="flex h-9 items-center justify-center gap-2 rounded-full px-4 text-[13px] font-bold leading-[18px] text-[#b94418] transition-colors hover:bg-[#fff0ea] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d43a0c]"
          >
            بازنشانی برش
            <RefreshCw aria-hidden="true" size={18} strokeWidth={2} />
          </button>
        </div>
      </section>

      <div
        ref={previewRef}
        className="story-crop-preview-mobile-fit relative flex h-[600px] w-[420px] shrink-0 items-center justify-center overflow-hidden bg-[#100e0d] max-sm:order-1 max-sm:h-[min(600px,70dvh)] max-sm:w-full"
        aria-label="پیش‌نمایش برش استوری"
      >
        <div className="crop-container relative h-full min-h-0 !w-full !bg-[#100e0d]">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={isFullscreenSelected ? 9 / 16 : undefined}
            cropSize={cropSize}
            showGrid={false}
            restrictPosition={false}
            onCropChange={onCropChange}
            onCropComplete={handleCropComplete}
          />
        </div>
      </div>
    </div>
  );
}

export default StoryCropStep;
