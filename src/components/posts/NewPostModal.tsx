
import type {
  NewPostModalProps,
  NewPostStep,
  EditedImage,
  SlideEdit,
} from "@/types/newpost";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";

import SizeStep from "./SizeStep";
import MediaStep from "./MediaStep";
import DescriptionStep from "./DescriptionStep";

import { getCroppedImage } from "@/utils/cropImage";

function NewPostModal({ isOpen, onClose }: NewPostModalProps) {
  const [currentStep, setCurrentStep] = useState<NewPostStep>("media");

  const [selectedImages, setSelectedImages] = useState<File[]>([]);

  const [editedImages, setEditedImages] = useState<EditedImage[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slideEdits, setSlideEdits] = useState<Record<number, SlideEdit>>({});

  const [isCropping, setIsCropping] = useState(false);
  const [cropError, setCropError] = useState("");


  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isCloseFriends, setIsCloseFriends] = useState(false);
  const [commentsDisabled, setCommentsDisabled] = useState(false);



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
              throw new Error(`Crop area for slide ${index + 1} is not ready`);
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
              onClick={handleNextStep}
              disabled={
                isCropping ||
                currentStep === "description" ||
                (currentStep === "media" && selectedImages.length === 0)
              }
            >
              {isCropping ? "در حال برش..." : "ادامه"}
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
              onClick={() => {
                if (currentStep === "description") {
                  setCurrentStep("size");
                } else if (currentStep === "size") {
                  setCurrentStep("media");
                }
              }}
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
            {/* MediaStep */}
            <div className="step-item">
              <div
                className={`step-bar ${
                  currentStep === "media"
                    ? "current-bar"
                    : currentStep === "size" || currentStep === "description"
                      ? "completed-bar"
                      : "future-bar"
                }`}
              />

              <div
                className={`step-label ${
                  currentStep === "media" ? "current-label" : "completed-label"
                }`}
              >
                انتخاب تصویر
                {currentStep !== "media" && (
                  <span className="step-check">✓</span>
                )}
              </div>
            </div>

            {/* SizeStep */}
            <div className="step-item">
              <div
                className={`step-bar ${
                  currentStep === "size"
                    ? "current-bar"
                    : currentStep === "description"
                      ? "completed-bar"
                      : "future-bar"
                }`}
              />

              <div
                className={`step-label ${
                  currentStep === "size"
                    ? "current-label"
                    : currentStep === "description"
                      ? "completed-label"
                      : "future-label"
                }`}
              >
                اندازه
                {currentStep === "description" && (
                  <span className="step-check">✓</span>
                )}
              </div>
            </div>

            {/* DescriptionStep */}
            <div className="step-item">
              <div
                className={`step-bar ${
                  currentStep === "description" ? "current-bar" : "future-bar"
                }`}
              />

              <div
                className={`step-label ${
                  currentStep === "description"
                    ? "current-label"
                    : "future-label"
                }`}
              >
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

        {/* Step content */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {currentStep === "media" ? (
            <MediaStep
              selectedImages={selectedImages}
              setSelectedImages={setSelectedImages}
            />
          ) : currentStep === "size" ? (
            <SizeStep
              selectedImages={selectedImages}
              currentSlide={currentSlide}
              setCurrentSlide={setCurrentSlide}
              slideEdits={slideEdits}
              setSlideEdits={setSlideEdits}
            />
          ) : (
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
            )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default NewPostModal;
