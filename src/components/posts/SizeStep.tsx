import type { SizeStepProps, SlideEdit } from "@/types/newpost";
import { useEffect, useState } from "react";
import Cropper from "react-easy-crop";

function SizeStep({
  selectedImages,
  currentSlide,
  setCurrentSlide,
  slideEdits,
  setSlideEdits,
}: SizeStepProps) {
  const defaultSlideEdit: SlideEdit = {
    crop: { x: 0, y: 0 },
    zoom: 1,
    rotation: 0,
    aspectRatio: 1,
    croppedAreaPixels: null,
  };

  const [thumbnailUrls, setThumbnailUrls] = useState<string[]>([]);

  const currentSlideEdit = slideEdits[currentSlide] ?? defaultSlideEdit;

  function updateCurrentSlideEdit(updates: Partial<SlideEdit>) {
    setSlideEdits((prev) => ({
      ...prev,
      [currentSlide]: {
        ...(prev[currentSlide] ?? defaultSlideEdit),
        ...updates,
      },
    }));
  }

  useEffect(() => {
    const urls = selectedImages.map((image) => URL.createObjectURL(image));

    setThumbnailUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  function handleReset() {
    updateCurrentSlideEdit({
      crop: { x: 0, y: 0 },
      zoom: 1,
      rotation: 0,
      aspectRatio: 1,
      croppedAreaPixels: null,
    });
  }

  function handleRotate() {
    updateCurrentSlideEdit({
      rotation: (currentSlideEdit.rotation + 90) % 360,
    });
  }

  return (
    <div className="size-step">
      <div className="size-controls">
        <div className="aspect-section">
          <div className="aspect-header">
            <h1 className="aspect-title">نسبت تصویر</h1>
          </div>

          <div className="aspect-options">
            <button
              type="button"
              onClick={() => updateCurrentSlideEdit({ aspectRatio: 4 / 5 })}
              className={`aspect-button portrait-button ${
                currentSlideEdit.aspectRatio === 4 / 5 ? "aspect-active" : ""
              }`}
            >
              ۴:۵ · عمودی
            </button>

            <button
              type="button"
              onClick={() => updateCurrentSlideEdit({ aspectRatio: 1 })}
              className={`aspect-button square-button ${
                currentSlideEdit.aspectRatio === 1 ? "aspect-active" : ""
              }`}
            >
              ۱:۱ · مربع
            </button>
          </div>
        </div>

        <div className="zoom-section">
          <div className="zoom-header">
            <h2 className="zoom-title">بزرگ‌نمایی</h2>

            <span className="zoom-value">
              {Math.round(currentSlideEdit.zoom * 100)}%
            </span>
          </div>

          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={currentSlideEdit.zoom}
            onChange={(event) =>
              updateCurrentSlideEdit({
                zoom: Number(event.target.value),
              })
            }
            className="zoom-slider"
            aria-label="بزرگ‌نمایی تصویر"
          />
        </div>

        <div className="drag-tip">
          <span className="move-icon">✥</span>

          <p>
            بعد از بزرگ‌نمایی، تصویر را داخل کادر بکش تا جای دلخواه دیده شود.
          </p>
        </div>

        <div className="size-actions">
          <div className="action-spacer" />

          <button type="button" className="reset-button" onClick={handleReset}>
            بازنشانی
          </button>

          <button
            type="button"
            className="rotate-button"
            onClick={handleRotate}
          >
            <span className="rotate-icon">↻</span>
            چرخش ۹۰ درجه
          </button>
        </div>
      </div>

      <div className="size-stage">
        <div className="crop-container relative">
          {thumbnailUrls[currentSlide] && (
            <Cropper
              showGrid={true}
              key={currentSlide}
              image={thumbnailUrls[currentSlide]}
              crop={currentSlideEdit.crop}
              zoom={currentSlideEdit.zoom}
              rotation={currentSlideEdit.rotation}
              aspect={currentSlideEdit.aspectRatio}
              onCropChange={(crop) => updateCurrentSlideEdit({ crop })}
              onZoomChange={(zoom) => updateCurrentSlideEdit({ zoom })}
              onRotationChange={(rotation) =>
                updateCurrentSlideEdit({ rotation })
              }
              onCropComplete={(_, croppedAreaPixels) =>
                updateCurrentSlideEdit({ croppedAreaPixels })
              }
            />
          )}

          <div className="absolute top-4 left-4 z-20 bg-black/60 text-white text-xs px-3 py-1.5 rounded-md pointer-events-none">
            {currentSlideEdit.aspectRatio === 4 / 5 ? "4:5" : "1:1"}
          </div>

          <div className="absolute top-4 right-4 z-20 bg-black/60 text-white text-xs px-3 py-1.5 rounded-md pointer-events-none">
            اسلاید {currentSlide + 1} از {selectedImages.length}
          </div>
        </div>

        <div className="thumbnail-list">
          <button
            type="button"
            className="thumbnail-add"
            aria-label="افزودن تصویر"
          />

          {thumbnailUrls.map((imageUrl, index) => (
            <button
              key={index}
              type="button"
              onClick={() => setCurrentSlide(index)}
              className={`thumbnail ${
                index === currentSlide ? "thumbnail-active" : ""
              }`}
            >
              <img src={imageUrl} alt={`Thumbnail ${index + 1}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SizeStep;
