
import type { MediaStepProps } from "@/types/newpost";
import { useEffect, useRef, useState } from "react";

function MediaStep({ selectedImages, setSelectedImages }: MediaStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = selectedImages.map((file) => URL.createObjectURL(file));
    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  function handleAddImages(files: File[]) {
    const imageFiles = files.filter((file) => file.type.startsWith("image/"));
    const remainingSlots = 10 - selectedImages.length;
    const newFiles = imageFiles.slice(0, remainingSlots);

    if (newFiles.length > 0) {
      setSelectedImages((previousImages) => [...previousImages, ...newFiles]);
    }

    if (imageFiles.length !== files.length) {
      setError("فقط فایل‌های تصویری قابل انتخاب هستند.");
    } else if (imageFiles.length > remainingSlots) {
      setError("حداکثر می‌توانید ۱۰ تصویر انتخاب کنید.");
    } else {
      setError("");
    }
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
    <div
      className={`media-step-container ${
        previewUrls.length > 0 ? "bg-[#0B0B0D]" : "bg-white"
      }`}
    >
      <input
        type="file"
        multiple
        accept="image/*"
        ref={fileInputRef}
        className="hidden"
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          handleAddImages(files);
          event.target.value = "";
        }}
      />

      {error && <div className="media-error">{error}</div>}

      {previewUrls.length === 0 ? (
        <div
          className="media-dropzone"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="media-dropzone-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="media-upload-svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z"
              />
            </svg>
          </div>

          <p className="media-dropzone-title">
            عکس یا ویدیو را اینجا رها کن
          </p>

          <p className="media-dropzone-description">
            تا ۱۰ عکس برای پست چرخ‌فلکی؛ ویدیو تک‌فایلی است.
          </p>

          <button type="button" className="media-select-button">
            انتخاب از دستگاه
          </button>
        </div>
      ) : (
        <div className="media-gallery" dir="rtl">
          <div className="media-preview-stage">
            <img
              src={previewUrls[activeImageIndex]}
              alt="Active preview"
              className="media-preview-image"
            />

            <div className="media-slide-counter">
              اسلاید {activeImageIndex + 1} از {previewUrls.length}
            </div>
          </div>

          <div className="media-thumbnails">
            {previewUrls.map((url, index) => (
              <div
                key={index}
                onClick={() => setActiveImageIndex(index)}
                className={`media-thumbnail ${
                  index === activeImageIndex ? "active" : ""
                }`}
              >
                <img
                  src={url}
                  alt={`Thumbnail ${index + 1}`}
                  className="media-thumbnail-image"
                />

                <button
                  type="button"
                  onClick={(e) => handleRemoveImage(index, e)}
                  className="media-remove-button"
                  title="حذف تصویر"
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="media-remove-icon"
                  >
                    <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
                  </svg>
                </button>
              </div>
            ))}

            {selectedImages.length < 10 && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="media-add-button"
                title="افزودن تصویر جدید"
              >
                <span>+</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MediaStep;
