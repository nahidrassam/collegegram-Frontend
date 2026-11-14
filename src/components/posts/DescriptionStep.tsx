import type { DescriptionStepProps } from "@/types/newpost";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useEffect, useState } from "react";

export default function DescriptionStep({
  editedImages,
  caption,
  setCaption,
  tags,
  setTags,
  isCloseFriends,
  setIsCloseFriends,
  commentsDisabled,
  setCommentsDisabled,
}: DescriptionStepProps) {
  const [tagInput, setTagInput] = useState("");
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    const urls = editedImages.map((image) => URL.createObjectURL(image.file));

    setPreviewUrls(urls);
    setActiveImageIndex(0);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [editedImages]);

  function handleAddTag() {
    const newTag = tagInput.trim();
    if (!newTag) return;

    const formattedTag = newTag.startsWith("#") ? newTag : `#${newTag}`;
    if (formattedTag === "#" || tags.includes(formattedTag)) return;

    setTags((prev) => [...prev, formattedTag]);
    setTagInput("");
  }

  return (
    <div className="description-step-container">
      <div className="description-form-panel">
        <div className="description-field-group">
          <div className="flex justify-between items-center">
            <label className="description-label">توضیح پست</label>
            <span className="text-xs text-[#78716C]">
              {caption.length} از ۲۲۰۰
            </span>
          </div>

          <Textarea
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            maxLength={2200}
            placeholder="نوشتن کپشن..."
            className="resize-none min-h-[120px]"
          />
        </div>

        <div className="description-field-group">
          <label className="description-label">تگ</label>

          <div className="description-tags-box">
            {tags.map((tag) => (
              <span key={tag} className="description-tag-chip">
                {tag}
              </span>
            ))}

            <Input
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="#hashtag"
              className="description-tag-input"
            />
          </div>
        </div>

        <div className="description-switches-box">
          <div className="description-switch-row">
            <div className="description-switch-info">
              <span className="description-label">فقط برای جمع صمیمی</span>
              <p className="description-switch-desc">
                این پست با نشان سبز جمع صمیمی دیده می‌شود.
              </p>
            </div>

            <Switch
              checked={isCloseFriends}
              onCheckedChange={setIsCloseFriends}
            />
          </div>

          <div className="description-switch-row">
            <div className="description-switch-info">
              <span className="description-label">بستن دیدگاه‌ها</span>
              <p className="description-switch-desc">
                اگر نمی‌خواهی زیر پست بحث شود.
              </p>
            </div>

            <Switch
              checked={commentsDisabled}
              onCheckedChange={setCommentsDisabled}
            />
          </div>
        </div>
      </div>

      <div className="description-preview-panel">
        {previewUrls.length > 0 ? (
          <div className="relative flex-1 w-full flex items-center justify-center overflow-hidden">
            <img
              src={previewUrls[activeImageIndex] ?? previewUrls[0]}
              alt="Preview"
              className="max-h-full max-w-full object-contain"
            />

            <div className="absolute top-4 left-4 bg-black/60 text-white text-xs px-2.5 py-1 rounded-md">
              اسلاید {activeImageIndex + 1} از {previewUrls.length}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center flex-1 text-zinc-500">
            تصویری موجود نیست
          </div>
        )}

        <div className="flex flex-row items-center gap-2 overflow-x-auto w-full pt-4">
          {previewUrls.map((url, index) => (
            <div
              key={index}
              onClick={() => setActiveImageIndex(index)}
              className={`w-16 h-16 rounded-xl overflow-hidden cursor-pointer border-2 transition-all flex-shrink-0 ${
                index === activeImageIndex
                  ? "border-[#D43A0C]"
                  : "border-transparent opacity-70 hover:opacity-100"
              }`}
            >
              <img
                src={url}
                alt="Thumbnail"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
