import type { SizeStepProps } from "@/types/newpost";
import { useEffect, useState } from "react";
import Cropper from "react-easy-crop";

function SizeStep({
  selectedImages,
  currentSlide,
  setCurrentSlide,
}: SizeStepProps) {
  const [thumbnailUrls, setThumbnailUrls] = useState<string[]>([]);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspectRatio, setAspectRatio] = useState(1);
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    const urls = selectedImages.map((image) => URL.createObjectURL(image));

    setThumbnailUrls(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedImages]);

  function handleReset() {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setAspectRatio(1);
  }

  function handleRotate() {
    setRotation((prev) => (prev + 90) % 360);
  }

  return (
    <div className="size-step">
      {/* leftside */}
      <div className="size-controls">
        <div className="aspect-section">
          <div className="aspect-header">
            <h1 className="aspect-title">نسبت تصویر</h1>
          </div>

          <div className="aspect-options">
            <button
              type="button"
              onClick={() => setAspectRatio(4 / 5)}
              className={`aspect-button portrait-button ${
                aspectRatio === 4 / 5 ? "aspect-active" : ""
              }`}
            >
              ۴:۵ · عمودی
            </button>

            <button
              type="button"
              onClick={() => setAspectRatio(1)}
              className={`aspect-button square-button ${
                aspectRatio === 1 ? "aspect-active" : ""
              }`}
            >
              ۱:۱ · مربع
            </button>
          </div>
        </div>

        <div className="zoom-section">
          <div className="zoom-header">
            <span className="zoom-value">{Math.round(zoom * 100)}%</span>
            <h2 className="zoom-title">بزرگ‌نمایی</h2>
          </div>

          <input
            type="range"
            min={1}
            max={3}
            step={0.1}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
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

      {/* Right Side */}
      <div className="size-stage">
        <div className="crop-container">
          {thumbnailUrls[currentSlide] && (
            <Cropper
              image={thumbnailUrls[currentSlide]}
              crop={crop}
              zoom={zoom}
              rotation={rotation}
              aspect={aspectRatio}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onRotationChange={setRotation}
            />
          )}
        </div>

        <div className="thumbnail-list">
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
