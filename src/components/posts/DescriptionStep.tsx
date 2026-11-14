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
      const urls = editedImages.map((image) =>
        URL.createObjectURL(image.file)
      );

      setPreviewUrls(urls);
      setActiveImageIndex(0);

      return () => {
        urls.forEach((url) => URL.revokeObjectURL(url));
      };
    }, [editedImages]);



    function handleAddTag() {
      const newTag = tagInput.trim();

      if (!newTag) return;

      const formattedTag = newTag.startsWith("#")
        ? newTag
        : `#${newTag}`;

      if (formattedTag === "#" || tags.includes(formattedTag)) return;

      setTags((prev) => [...prev, formattedTag]);
      setTagInput("");
    }


    // function handleRemoveTag(tagToRemove: string) {
    //   setTags((prev) => prev.filter((tag) => tag !== tagToRemove));
    // }









  return (
    <div>
      <h2>توضیح پست</h2>

      {previewUrls.length > 0 && (
        <div>
          <img
            src={previewUrls[activeImageIndex] ?? previewUrls[0]}
            alt={`تصویر ${activeImageIndex + 1}`}
          />

          <div>
            {previewUrls.map((url, index) => (
              <img
                key={index}
                src={url}
                alt={`پیش‌نمایش ${index + 1}`}
                onClick={() => setActiveImageIndex(index)}
              />
            ))}
          </div>
        </div>
      )}




      <Textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        maxLength={2200}
      />
      <p>{caption.length} از ۲۲۰۰</p>



    <div>
      {tags.map((tag) => (
        <span key={tag}>{tag}</span>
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
        placeholder="#test1"
      />
    </div>


      <div>
        <div>
          <span>فقط برای جمع صمیمی</span>
          <p>این پست با نشان سبز جمع صمیمی دیده می‌شود.</p>
        </div>

        <Switch
          checked={isCloseFriends}
          onCheckedChange={setIsCloseFriends}
        />
      </div>

      <div>
        <div>
          <span>بستن دیدگاه‌ها</span>
          <p>اگر نمی‌خواهی زیر پست بحث شود.</p>
        </div>

        <Switch
          checked={commentsDisabled}
          onCheckedChange={setCommentsDisabled}
        />
      </div>
          </div>

  


  );
}