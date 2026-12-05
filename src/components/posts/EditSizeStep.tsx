import { useState } from "react";
import type { PostDetailMedia } from "@/types/postDetail";
import { toAbsoluteUrl } from "@/lib/feed";

interface Props {
  media: PostDetailMedia[];
}

function EditSizeStep({ media }: Props) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const previewUrls = media.map(
    (item) => toAbsoluteUrl(item.image_url) ?? "",
  );
  const activeUrl = previewUrls[activeImageIndex] ?? previewUrls[0];

  return (
    <div className="size-step">
      <div className="size-controls">
        <div className="aspect-section">
          <div className="aspect-header">
            <h1 className="aspect-title">اندازه تصویر</h1>
          </div>

          <p className="edit-post-readonly-text">
            اندازه و برش تصویر پس از انتشار قابل تغییر نیست.
          </p>
        </div>
      </div>

      <div className="size-stage">
        <div className="crop-container relative">
          {activeUrl ? (
            <img
              src={activeUrl}
              alt={`تصویر ${activeImageIndex + 1} از ${previewUrls.length}`}
              className="absolute inset-0 h-full w-full object-contain"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-zinc-500">
              رسانه‌ای برای این پست وجود ندارد
            </div>
          )}

          {previewUrls.length > 0 && (
            <div className="absolute right-4 top-4 z-20 rounded-md bg-black/60 px-3 py-1.5 text-xs text-white">
              اسلاید {activeImageIndex + 1} از {previewUrls.length}
            </div>
          )}
        </div>

        <div className="thumbnail-list">
          {previewUrls.map((url, index) => (
            <button
              key={media[index]?.id ?? index}
              type="button"
              onClick={() => setActiveImageIndex(index)}
              className={`thumbnail ${
                index === activeImageIndex ? "thumbnail-active" : ""
              }`}
            >
              <img src={url} alt={`تصویر ${index + 1}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default EditSizeStep;
