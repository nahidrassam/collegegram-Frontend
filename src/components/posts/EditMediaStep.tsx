import { useState } from "react";
import type { PostDetailMedia } from "@/types/postDetail";
import { toAbsoluteUrl } from "@/lib/feed";

interface Props {
  media: PostDetailMedia[];
}

function EditMediaStep({ media }: Props) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const previewUrls = media.map(
    (item) => toAbsoluteUrl(item.image_url) ?? "",
  );

  if (previewUrls.length === 0) {
    return (
      <div className="media-step-container">
        <div className="media-dropzone cursor-default hover:border-[#A8A29E]">
          <p className="mb-1 text-lg font-medium text-zinc-800">
            رسانه‌ای برای این پست وجود ندارد
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="media-step-container">
      <div className="mx-auto flex h-full w-full max-w-4xl flex-col gap-4">
        <div className="media-preview-stage">
          <img
            src={previewUrls[activeImageIndex] ?? previewUrls[0]}
            alt={`تصویر ${activeImageIndex + 1} از ${previewUrls.length}`}
            className="max-h-full max-w-full object-contain"
          />

          <div className="absolute left-4 top-4 rounded-md bg-black/60 px-2.5 py-1 text-xs text-white">
            اسلاید {activeImageIndex + 1} از {previewUrls.length}
          </div>
        </div>

        <div className="media-thumbnail-list">
          {previewUrls.map((url, index) => (
            <div
              key={media[index]?.id ?? index}
              onClick={() => setActiveImageIndex(index)}
              className={`media-thumbnail-item ${
                index === activeImageIndex
                  ? "media-thumbnail-active"
                  : "opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={url}
                alt={`تصویر ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default EditMediaStep;
