import type {
  NewPostModalProps,
  NewPostStep,
  EditedImage,
} from "@/types/newpost";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useState } from "react";
import SizeStep from "./SizeStep";
// import MediaStep from "./MediaStep";
// import DescriptionStep from "./DescriptionStep";
function NewPostModal({ isOpen, onClose }: NewPostModalProps) {
  const [currentStep, setCurrentStep] = useState<NewPostStep>("size");
  const [selectedImages] = useState<File[]>([]);
  const [editedImages, setEditedImages] = useState<EditedImage[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);

  function handleNextStep() {
    if (currentStep === "media") {
      setCurrentStep("size");
    } else if (currentStep === "size") {
      setCurrentStep("description");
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
            >
              ادامه
            </button>

            <div className="topbar-spacer" />
            <div className="studio-title">
              <h2>پست تازه</h2>
              <p>
                <span className="save-check">✓</span>
                ذخیره خودکار در پیش‌نویس
              </p>
            </div>
            <span className="header-chevron">›</span>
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
              <div className="step-bar completed-bar" />
              <div className="step-label completed-label">
                <span>انتخاب تصویر</span>
                <span className="step-check">✓</span>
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
                  currentStep === "size" ? "current-label" : "completed-label"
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

        {/* {currentStep === "media" ? (
          <MediaStep />
        ) : currentStep === "size" ? (
          <SizeStep
            selectedImages={selectedImages}
            editedImages={editedImages}
            setEditedImages={setEditedImages}
            currentSlide={currentSlide}
            setCurrentSlide={setCurrentSlide}
            onNext={handleNextStep}
          />
        ) : (
          <DescriptionStep />
        )} */}

        <SizeStep
          selectedImages={selectedImages}
          editedImages={editedImages}
          setEditedImages={setEditedImages}
          currentSlide={currentSlide}
          setCurrentSlide={setCurrentSlide}
          onNext={handleNextStep}
        />
      </DialogContent>
    </Dialog>
  );
}

export default NewPostModal;
