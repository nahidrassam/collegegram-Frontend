import { useState } from "react";
import { Info } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toAbsoluteUrl } from "@/lib/feed";
import type { PostDetailMedia } from "@/types/postDetail";

interface Props {
  media: PostDetailMedia[];

  caption: string;
  setCaption: Dispatch<SetStateAction<string>>;

  tags: string[];
  setTags: Dispatch<SetStateAction<string[]>>;

  isCloseFriends: boolean;
  setIsCloseFriends: Dispatch<SetStateAction<boolean>>;

  commentsDisabled: boolean;
  setCommentsDisabled: Dispatch<SetStateAction<boolean>>;
}

function EditDescriptionStep({
  media,
  caption,
  setCaption,
  tags,
  setTags,
  isCloseFriends,
  setIsCloseFriends,
  commentsDisabled,
  setCommentsDisabled,
}: Props) {
  const [tagInput, setTagInput] = useState("");
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const previewUrls = media.map(
    (item) => toAbsoluteUrl(item.image_url) ?? "",
  );

  function handleAddTag() {
    const newTag = tagInput.trim();
    if (!newTag) return;

    const formattedTag = newTag.startsWith("#") ? newTag : `#${newTag}`;
    if (formattedTag === "#" || tags.includes(formattedTag)) return;

    setTags((prev) => [...prev, formattedTag]);
    setTagInput("");
  }

  function handleRemoveTag(tagToRemove: string) {
    setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
  }

  return (
    <div className="description-step-container">
      <div className="description-preview-panel">
        {previewUrls.length > 0 ? (
          <div className="description-main-preview">
            <img
              src={previewUrls[activeImageIndex] ?? previewUrls[0]}
              alt="پیش‌نمایش تصویر پست"
              className="description-main-image"
            />

            <div className="description-slide-counter">
              اسلاید {activeImageIndex + 1} از {previewUrls.length}
            </div>
          </div>
        ) : (
          <div className="description-empty-preview">تصویری موجود نیست</div>
        )}

        <div className="description-thumbnails">
          {previewUrls.map((url, index) => (
            <div
              key={media[index]?.id ?? index}
              onClick={() => setActiveImageIndex(index)}
              className={`description-thumbnail ${
                index === activeImageIndex
                  ? "description-thumbnail-active"
                  : "description-thumbnail-inactive"
              }`}
            >
              <img
                src={url}
                alt={`تصویر ${index + 1}`}
                className="description-thumbnail-image"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="description-form-panel">
        <div className="description-field-group">
          <div className="description-field-header">
            <label className="description-label">توضیح پست</label>
            <span className="description-caption-counter">
              {caption.length} از ۲۲۰۰
            </span>
          </div>

          <Textarea
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            maxLength={2200}
            placeholder="نوشتن کپشن..."
            className="description-caption-input"
          />
        </div>

        <div className="description-field-group">
          <label className="description-label">تگ</label>

          <div className="description-tags-box">
            {tags.map((tag) => (
              <span key={tag} className="description-tag-chip">
                {tag}

                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="description-tag-remove"
                  aria-label={`حذف ${tag}`}
                >
                  ×
                </button>
              </span>
            ))}

            <Input
              value={tagInput}
              onChange={(event) => setTagInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  handleAddTag();
                }
              }}
              placeholder="#Test"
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

        <div className="edit-post-media-note mt-auto">
          <Info size={16} aria-hidden="true" />
          <span>رسانه‌های پست منتشرشده قابل تغییر نیستند.</span>
        </div>
      </div>
    </div>
  );
}

export default EditDescriptionStep;
