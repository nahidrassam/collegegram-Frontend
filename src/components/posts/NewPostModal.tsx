import type {
  NewPostModalProps,
  NewPostStep,
  EditedImage,
  SlideEdit,
} from "@/types/newpost";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import SizeStep from "./SizeStep";
import MediaStep from "./MediaStep";
import DescriptionStep from "./DescriptionStep";

import { createPost } from "@/api/posts";
import { getCroppedImage } from "@/utils/cropImage";

function NewPostModal({ isOpen, onClose, onPostCreated }: NewPostModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const [currentStep, setCurrentStep] = useState<NewPostStep>("media");

  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [editedImages, setEditedImages] = useState<EditedImage[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slideEdits, setSlideEdits] = useState<Record<number, SlideEdit>>({});

  const [isCropping, setIsCropping] = useState(false);
  const [cropError, setCropError] = useState("");

  // DescriptionStep states
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isCloseFriends, setIsCloseFriends] = useState(false);
  const [commentsDisabled, setCommentsDisabled] = useState(false);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCurrentStep("media");

      setSelectedImages([]);
      setEditedImages([]);

      setCurrentSlide(0);
      setSlideEdits({});

      setIsCropping(false);
      setCropError("");

      setCaption("");
      setTags([]);
      setIsCloseFriends(false);
      setCommentsDisabled(false);

      setIsSubmitting(false);
      setSubmitError("");
      setSubmitSuccess(false);
    }
  }, [isOpen]);

  const defaultSlideEdit: SlideEdit = {
    crop: { x: 0, y: 0 },
    zoom: 1,
    rotation: 0,
    aspectRatio: 1,
    croppedAreaPixels: null,
  };

  async function handleNextStep() {
    if (isCropping) return;

    if (currentStep === "media") {
      setCurrentStep("size");
      return;
    }

    if (currentStep === "size") {
      if (selectedImages.length === 0) {
        setCropError("ابتدا حداقل یک تصویر انتخاب کن.");
        return;
      }

      setIsCropping(true);
      setCropError("");

      try {
        const croppedImages = await Promise.all(
          selectedImages.map(async (image, index) => {
            const edit = slideEdits[index] ?? defaultSlideEdit;

            if (!edit.croppedAreaPixels) {
              throw new Error(
                `ناحیهٔ برش اسلاید ${index + 1} هنوز آماده نیست. لطفاً اسلاید را یک بار باز کن و دوباره ادامه بده.`,
              );
            }

            const croppedFile = await getCroppedImage(
              image,
              edit.croppedAreaPixels,
              edit.rotation,
            );

            return {
              file: croppedFile,
              zoom: edit.zoom,
              positionX: edit.crop.x,
              positionY: edit.crop.y,
              aspectRatio: edit.aspectRatio === 4 / 5 ? "4:5" : "1:1",
              rotation: edit.rotation,
            };
          }),
        );

        setEditedImages(croppedImages);
        setCurrentStep("description");
      } catch (error) {
        console.error("Failed to crop images:", error);

        setCropError(
          error instanceof Error
            ? error.message
            : "برش تصاویر با خطا مواجه شد.",
        );
      } finally {
        setIsCropping(false);
      }
    }
  }

  async function handlePublish() {
    if (isSubmitting || isCropping || submitSuccess) return;

    setIsSubmitting(true);
    setSubmitError("");
    setSubmitSuccess(false);

    try {
      await createPost(
        caption,
        editedImages,
        tags,
        isCloseFriends,
        commentsDisabled,
      );
      onPostCreated?.();
      onClose();
    } catch (error) {
      console.error("Failed to create post:", error);

      setSubmitError(
        error instanceof Error ? error.message : "انتشار پست با خطا مواجه شد.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleBackStep() {
    if (currentStep === "description") {
      setCurrentStep("size");
    } else if (currentStep === "size") {
      setCurrentStep("media");
    }
  }

  function getStepBarClass(step: NewPostStep) {
    if (currentStep === step) return "current-bar";

    if (
      (step === "media" && currentStep !== "media") ||
      (step === "size" && currentStep === "description")
    ) {
      return "completed-bar";
    }

    return "future-bar";
  }

  function getStepLabelClass(step: NewPostStep) {
    if (currentStep === step) return "current-label";

    if (
      (step === "media" && currentStep !== "media") ||
      (step === "size" && currentStep === "description")
    ) {
      return "completed-label";
    }

    return "future-label";
  }

  function renderStepContent() {
    if (currentStep === "media") {
      return (
        <MediaStep
          selectedImages={selectedImages}
          setSelectedImages={setSelectedImages}
        />
      );
    }

    if (currentStep === "size") {
      return (
        <SizeStep
          selectedImages={selectedImages}
          currentSlide={currentSlide}
          setCurrentSlide={setCurrentSlide}
          slideEdits={slideEdits}
          setSlideEdits={setSlideEdits}
        />
      );
    }

    if (currentStep === "description") {
      return (
        <DescriptionStep
          editedImages={editedImages}
          caption={caption}
          setCaption={setCaption}
          tags={tags}
          setTags={setTags}
          isCloseFriends={isCloseFriends}
          setIsCloseFriends={setIsCloseFriends}
          commentsDisabled={commentsDisabled}
          setCommentsDisabled={setCommentsDisabled}
        />
      );
    }

    return null;
  }

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          onClose();
        }
      }}
    >
      <DialogContent className="new-post-dialog w-[960px] max-w-[calc(100vw-32px)] h-[711px] max-h-[calc(100vh-32px)] p-0 bg-white overflow-hidden flex flex-col">
        <div className="studio-header">
          <div className="studio-topbar">
            <button
              type="button"
              className="continue-button"
              onClick={
                currentStep === "description" ? handlePublish : handleNextStep
              }
              disabled={
                isCropping ||
                isSubmitting ||
                submitSuccess ||
                (currentStep === "media" && selectedImages.length === 0)
              }
            >
              {isSubmitting
                ? "در حال انتشار..."
                : submitSuccess
                  ? "منتشر شد"
                  : currentStep === "description"
                    ? "انتشار پست"
                    : "ادامه"}
            </button>

            <div className="topbar-spacer" />

            <div className="studio-title">
              <h2>پست تازه</h2>
              <p>
                <span className="save-check">✓</span>
                ذخیره خودکار در پیش‌نویس
              </p>
            </div>

            <button
              type="button"
              className="header-chevron"
              onClick={handleBackStep}
              aria-label="بازگشت به مرحله قبل"
            >
              ›
            </button>

            <button
              type="button"
              className="header-close"
              onClick={onClose}
              aria-label="بستن"
            >
              ×
            </button>
          </div>

          <div className="stepper">
            <div className="step-item">
              <div className={`step-bar ${getStepBarClass("media")}`} />

              <div className={`step-label ${getStepLabelClass("media")}`}>
                انتخاب تصویر
                {currentStep !== "media" && (
                  <span className="step-check">✓</span>
                )}
              </div>
            </div>

            <div className="step-item">
              <div className={`step-bar ${getStepBarClass("size")}`} />

              <div className={`step-label ${getStepLabelClass("size")}`}>
                اندازه
                {currentStep === "description" && (
                  <span className="step-check">✓</span>
                )}
              </div>
            </div>

            <div className="step-item">
              <div className={`step-bar ${getStepBarClass("description")}`} />

              <div className={`step-label ${getStepLabelClass("description")}`}>
                توضیحات
              </div>
            </div>
          </div>
        </div>

        {cropError && (
          <p role="alert" className="px-4 py-2 text-sm text-red-600">
            {cropError}
          </p>
        )}

        {submitError && (
          <p role="alert" className="px-4 py-2 text-sm text-red-600">
            {submitError}
          </p>
        )}

        {submitSuccess && (
          <p role="status" className="px-4 py-2 text-sm text-green-600">
            پست با موفقیت منتشر شد.
          </p>
        )}

        <div className="flex flex-col flex-1 min-h-0 overflow-x-hidden overflow-y-auto">
          {renderStepContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default NewPostModal;
