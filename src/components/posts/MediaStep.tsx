import type { MediaStepProps } from "@/types/newpost";
import { useEffect, useRef, useState } from "react";

function MediaStep({ selectedImages, setSelectedImages }: MediaStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [error, setError] = useState("");

  const MAX_IMAGES = 10;
  const MAX_FILE_SIZE = 5 * 1024 * 1024;

  const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

  useEffect(() => {
    const urls = selectedImages.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  function handleAddImages(files: File[]) {
    const remainingSlots = MAX_IMAGES - selectedImages.length;

    const validFiles: File[] = [];
    let hasInvalidFormat = false;
    let hasInvalidSize = false;
    let hasTooManyFiles = false;

    files.forEach((file) => {
      if (!ALLOWED_TYPES.includes(file.type)) {
        hasInvalidFormat = true;
        return;
      }

      if (file.size > MAX_FILE_SIZE) {
        hasInvalidSize = true;
        return;
      }

      if (validFiles.length >= remainingSlots) {
        hasTooManyFiles = true;
        return;
      }

      validFiles.push(file);
    });

    if (validFiles.length > 0) {
      setSelectedImages((previousImages) => [...previousImages, ...validFiles]);
    }

    const errors: string[] = [];

    if (hasInvalidFormat) {
      errors.push("فقط تصاویر JPEG، PNG و WebP قابل انتخاب هستند.");
    }

    if (hasInvalidSize) {
      errors.push("حجم هر تصویر نباید بیشتر از ۵ مگابایت باشد.");
    }

    if (hasTooManyFiles) {
      errors.push("حداکثر می‌توانید ۱۰ تصویر انتخاب کنید.");
    }

    setError(errors.join(" "));
  }

  function handleRemoveImage(index: number, event: React.MouseEvent) {
    event.stopPropagation();
    setError("");

    setSelectedImages((previousImages) =>
      previousImages.filter((_, i) => i !== index),
    );

    if (activeImageIndex >= index && activeImageIndex > 0) {
      setActiveImageIndex((prev) => prev - 1);
    }
  }

  return (
    <div className="media-step-container">
      <input
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        ref={fileInputRef}
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          handleAddImages(files);
          event.target.value = "";
        }}
      />

      {error && (
        <div className="mb-4 p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md w-full max-w-md text-center">
          {error}
        </div>
      )}

      {previewUrls.length === 0 ? (
        <div
          className="media-dropzone"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 mb-4 text-zinc-400 flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="w-12 h-12"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
              />
            </svg>
          </div>

          <p className="text-lg font-medium text-zinc-800 mb-1">
            عکس یا ویدیو را اینجا رها کن
          </p>

          <p className="text-sm text-zinc-500 mb-6">
            حداکثر ۱۰ تصویر با فرمت JPEG، PNG یا WebP
          </p>

          <button
            type="button"
            className="px-6 py-2.5 bg-[#D43A0C] text-white font-medium rounded-lg shadow hover:bg-[#b94418] transition-colors"
          >
            انتخاب از دستگاه
          </button>
        </div>
      ) : (
        <div className="flex flex-col w-full h-full max-w-4xl mx-auto gap-4">
          <div className="media-preview-stage">
            <img
              src={previewUrls[activeImageIndex]}
              alt="Active preview"
              className="max-h-full max-w-full object-contain"
            />

            <div className="absolute top-4 left-4 bg-black/60 text-white text-xs px-2.5 py-1 rounded-md">
              اسلاید {activeImageIndex + 1} از {previewUrls.length}
            </div>
          </div>

          <div className="media-thumbnail-list">
            {previewUrls.map((url, index) => (
              <div
                key={index}
                onClick={() => setActiveImageIndex(index)}
                className={`media-thumbnail-item ${
                  index === activeImageIndex
                    ? "media-thumbnail-active"
                    : "opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${index + 1}`}
                  className="w-full h-full object-cover"
                />

                <button
                  type="button"
                  onClick={(event) => handleRemoveImage(index, event)}
                  className="absolute top-1 right-1 bg-black/70 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                  title="حذف تصویر"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="w-3.5 h-3.5"
                  >
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                  </svg>
                </button>
              </div>
            ))}

            {selectedImages.length < MAX_IMAGES && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="media-add-btn"
                title="افزودن تصویر جدید"
              >
                <span className="text-2xl font-light">+</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MediaStep;
