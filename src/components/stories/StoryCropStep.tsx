import Cropper, { type Area, type Point } from "react-easy-crop";
import { Move, RefreshCw } from "lucide-react";
import { useState } from "react";

interface StoryCropStepProps {
  imageUrl: string;
  crop: Point;
  onCropChange: (crop: Point) => void;
  onCropComplete: (croppedAreaPixels: Area) => void;
}

function StoryCropStep({
  imageUrl,
  crop,
  onCropChange,
  onCropComplete,
}: StoryCropStepProps) {
  const zoom = 1;
  const [isFullscreenSelected, setIsFullscreenSelected] = useState(false);

  function handleCropComplete(_: Area, croppedAreaPixels: Area) {
    onCropComplete(croppedAreaPixels);
  }

  function handleReset() {
    onCropChange({ x: 0, y: 0 });


  function handleSelectFullscreen() {
    setIsFullscreenSelected(true);
    onCropChange(crop);
  }

  return (
    <div className="flex h-full min-h-0 w-full max-sm:flex-col" dir="ltr">
      <section
        className="flex h-[600px] w-[540px] shrink-0 flex-col gap-5 bg-white p-6 max-sm:order-2 max-sm:h-auto max-sm:w-full"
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
        className="relative flex h-[600px] w-[420px] shrink-0 items-center justify-center overflow-hidden bg-[#100e0d] max-sm:order-1 max-sm:h-[min(600px,70dvh)] max-sm:w-full"
        aria-label="پیش‌نمایش برش استوری"
      >
        <div className="crop-container relative h-full min-h-0 !w-full !bg-[#100e0d]">
          <Cropper
            image={imageUrl}
            crop={crop}
            zoom={zoom}
            aspect={isFullscreenSelected ? 9 / 16 : undefined}
            cropSize={{ width: 300, height: 533 }}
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
}

export default StoryCropStep;
