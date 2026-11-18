import { useEffect, useState } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import { Check, ChevronRight, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { getCroppedImage } from "@/utils/cropImage";
import type { StoryCreationModalProps, StoryStep } from "@/types/story";
import type { StoryGroup } from "@/types/storyViewer";
import StoryMediaStep from "./StoryMediaStep";
import StoryCropStep from "./StoryCropStep";
import StoryDetailsStep from "./StoryDetailsStep";

const steps: { id: StoryStep; label: string }[] = [
  { id: "media", label: "رسانه" },
  { id: "crop", label: "اندازه" },
  { id: "details", label: "توضیح" },
];

function StoryCreationModal({ isOpen, onClose, onPublish }: StoryCreationModalProps) {
  const [currentStep, setCurrentStep] = useState<StoryStep>("media");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [hasEditedCrop, setHasEditedCrop] = useState(false);
  const [caption, setCaption] = useState("");
  const [isCloseFriends, setIsCloseFriends] = useState(false);
  const [isCropping, setIsCropping] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!selectedFile) {
      setSourceUrl("");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    setSourceUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  useEffect(() => {
    if (isOpen) return;

    setCurrentStep("media");
    setSelectedFile(null);
    setPreviewUrl("");
    setCrop({ x: 0, y: 0 });
    setCroppedAreaPixels(null);
    setHasEditedCrop(false);
    setCaption("");
    setIsCloseFriends(false);
    setError("");
    setIsPublishing(false);
  }, [isOpen]);

  function handleSelectFile(file: File) {
    setSelectedFile(file);
    setCrop({ x: 0, y: 0 });
    setCroppedAreaPixels(null);
    setHasEditedCrop(false);
    setPreviewUrl("");
    setError("");
  }

  async function handlePublishStory() {
    if (!previewUrl) return;

    setError("");
    setIsPublishing(true);

    try {
      const imageResponse = await fetch(previewUrl);
      if (!imageResponse.ok) throw new Error("تصویر استوری در دسترس نیست.");

      const imageBlob = await imageResponse.blob();
      const storyId = `story-${Date.now()}`;
      const publishedImageUrl = URL.createObjectURL(imageBlob);

      const story: StoryGroup = {
        id: storyId,
        authorName: "شما",
        avatarUrl: "/images/Profile.jpg",
        ageLabel: "همین حالا",
        caption,
        isCloseFriends,
        isOwnStory: true,
        viewersCount: 0,
        slides: [
          {
            id: `${storyId}-slide-1`,
            imageUrl: publishedImageUrl,
            alt: "استوری شما",
          },
        ],
      };

      onPublish(story);
    } catch (publishError) {
      setError(
        publishError instanceof Error
          ? publishError.message
          : "انتشار استوری با خطا مواجه شد.",
      );
    } finally {
      setIsPublishing(false);
    }
  }

  async function handleContinue() {
    if (currentStep === "details") {
      await handlePublishStory();
      return;
    }

    if (currentStep === "media") {
      if (!selectedFile) {
        setError("لطفاً یک عکس انتخاب کن.");
        return;
      }
      setError("");
      setCurrentStep("crop");
      return;
    }

    if (currentStep !== "crop" || !selectedFile) return;

    setError("");

    if (!hasEditedCrop || !croppedAreaPixels) {
      setPreviewUrl(URL.createObjectURL(selectedFile));
      setCurrentStep("details");
      return;
    }

    setIsCropping(true);
    try {
      const croppedFile = await getCroppedImage(
        selectedFile,
        croppedAreaPixels,
        0,
      );
      setPreviewUrl(URL.createObjectURL(croppedFile));
      setCurrentStep("details");
    } catch (cropError) {
      setError(
        cropError instanceof Error
          ? cropError.message
          : "آماده‌سازی تصویر با خطا مواجه شد.",
      );
    } finally {
      setIsCropping(false);
    }
  }

  function handleBack() {
    setError("");

    if (currentStep === "details") {
      setPreviewUrl("");
      setCurrentStep("crop");
    } else if (currentStep === "crop") {
      setCurrentStep("media");
    }
  }

  function getStepBarClass(step: StoryStep) {
    if (currentStep === step) return "current-bar";
    if (
      (step === "media" && currentStep !== "media") ||
      (step === "crop" && currentStep === "details")
    ) {
      return "completed-bar";
    }
    return "future-bar";
  }

  function getStepLabelClass(step: StoryStep) {
    if (currentStep === step) return "current-label";
    if (
      (step === "media" && currentStep !== "media") ||
      (step === "crop" && currentStep === "details")
    ) {
      return "completed-label";
    }
    return "future-label";
  }

  const dialogHeight = currentStep === "media" ? "h-[459px]" : "h-[711px]";
  const canContinue =
    currentStep === "media"
      ? true
      : currentStep === "crop"
        ? !isCropping
        : Boolean(previewUrl) && !isPublishing;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        className={`new-post-dialog flex w-[960px] max-w-[calc(100vw-32px)] ${dialogHeight} max-h-[calc(100vh-32px)] flex-col overflow-hidden bg-white p-0`}
      >
        <div className="studio-header">
          <div className="studio-topbar">
            <button
              type="button"
              className="continue-button"
              onClick={handleContinue}
              disabled={!canContinue}
            >
              {currentStep === "crop" && isCropping
                ? "در حال آماده‌سازی..."
                : currentStep === "details" && isPublishing
                  ? "در حال انتشار..."
                  : currentStep === "details"
                    ? "انتشار استوری"
                    : "ادامه"}
            </button>

            <div className="topbar-spacer" />

            <div className="studio-title">
              <DialogTitle>استوری تازه</DialogTitle>
              <p>
                <Check aria-hidden="true" className="save-check" size={14} />
                ذخیره خودکار در پیش‌نویس
              </p>
            </div>

            <button
              type="button"
              className="header-chevron"
              onClick={handleBack}
              disabled={currentStep === "media"}
              aria-label="بازگشت به مرحله قبل"
            >
              <ChevronRight aria-hidden="true" size={22} />
            </button>

            <button
              type="button"
              className="header-close"
              onClick={onClose}
              aria-label="بستن"
            >
              <X aria-hidden="true" size={20} />
            </button>
          </div>

          <div className="stepper" aria-label="مراحل ساخت استوری">
            {steps.map((step) => (
              <div className="step-item" key={step.id}>
                <div className={`step-bar ${getStepBarClass(step.id)}`} />
                <div className={`step-label ${getStepLabelClass(step.id)}`}>
                  {step.label}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          className={`min-h-0 flex-1 overflow-hidden ${currentStep === "media" ? "h-[348px]" : "h-[600px]"}`}
        >
          {currentStep === "media" && (
            <StoryMediaStep
              selectedFile={selectedFile}
              onSelectFile={handleSelectFile}
            />
          )}

          {currentStep === "crop" && sourceUrl && (
            <StoryCropStep
              imageUrl={sourceUrl}
              crop={crop}
              onCropChange={(nextCrop) => {
                setCrop(nextCrop);
                setHasEditedCrop(true);
                setCroppedAreaPixels(null);
              }}
              onCropComplete={setCroppedAreaPixels}
            />
          )}

          {currentStep === "details" && previewUrl && (
            <StoryDetailsStep
              imageUrl={previewUrl}
              caption={caption}
              onCaptionChange={setCaption}
              isCloseFriends={isCloseFriends}
              onCloseFriendsChange={setIsCloseFriends}
            />
          )}
        </div>

        {error && (
          <p role="alert" className="px-6 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default StoryCreationModal;

