
import type { MediaStepProps } from "@/types/newpost";
import { useEffect, useRef, useState } from "react";

function MediaStep({ selectedImages, setSelectedImages }: MediaStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    const urls = selectedImages.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviewUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  function handleAddImages(files: File[]) {
    const imageFiles = files.filter((file) =>
      file.type.startsWith("image/")
    );

    const remainingSlots = 10 - selectedImages.length;
    const newFiles = imageFiles.slice(0, remainingSlots);

    setSelectedImages((previousImages) => [
      ...previousImages,
      ...newFiles,
    ]);

    if (imageFiles.length !== files.length) {
      setError("فقط فایل‌های تصویری قابل انتخاب هستند.");
    } else if (imageFiles.length > remainingSlots) {
      setError("حداکثر می‌توانید ۱۰ تصویر انتخاب کنید.");
    } else {
      setError("");
    }
  }

  function handleRemoveImage(index: number) {
    setSelectedImages((previousImages) =>
      previousImages.filter((file, i) => i !== index)
    );

    setError("");

    if (index === activeImageIndex) {
      setActiveImageIndex(0);
    } else if (index < activeImageIndex) {
      setActiveImageIndex((previousIndex) => previousIndex - 1);
    }
  }

  return (
    <div>
      <input
        type="file"
        multiple
        accept="image/*"
        ref={fileInputRef}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          handleAddImages(files);
          event.target.value = "";
        }}
      />

      {error && <p className="text-red-500">{error}</p>}

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={selectedImages.length >= 10}
      >
        افزودن تصویر
      </button>

      {previewUrls.length === 0 ? (
        <div>
          <p>هنوز تصویری انتخاب نکرده‌اید</p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
          >
            انتخاب تصویر
          </button>
        </div>
      ) : (
        <div>
          <img
            src={previewUrls[activeImageIndex]}
            alt="active image"
          />

          <div>
            {previewUrls.map((url, index) => (
              <div key={index}>
                <img
                  src={url}
                  alt={`thumbnail ${index + 1}`}
                  onClick={() => setActiveImageIndex(index)}
                />

                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                >
                  حذف
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MediaStep;
