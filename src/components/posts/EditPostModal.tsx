import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { getPostDetail } from "@/api/postDetail";
import { updatePost } from "@/api/posts";
import type { EditPostModalProps, EditPostStep } from "@/types/editpost";
import type { PostDetail } from "@/types/postDetail";
import EditDescriptionStep from "./EditDescriptionStep";
import EditMediaStep from "./EditMediaStep";
import EditSizeStep from "./EditSizeStep";

function EditPostModal({
  isOpen,
  postId,
  onClose,
  onPostUpdated,
}: EditPostModalProps) {
  const [currentStep, setCurrentStep] = useState<EditPostStep>("media");
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [caption, setCaption] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [isCloseFriends, setIsCloseFriends] = useState(false);
  const [commentsDisabled, setCommentsDisabled] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCurrentStep("media");
      setPost(null);
      setLoading(false);
      setLoadError("");
      setCaption("");
      setTags([]);
      setIsCloseFriends(false);
      setCommentsDisabled(false);
      setIsSubmitting(false);
      setSubmitError("");
      setSubmitSuccess(false);
      return;
    }

    let cancelled = false;

    setCurrentStep("media");
    setPost(null);
    setLoading(true);
    setLoadError("");
    setSubmitError("");
    setSubmitSuccess(false);

    getPostDetail(postId)
      .then((result) => {
        if (cancelled) return;

        const loadedPost = result.data;
        setPost(loadedPost);
        setCaption(loadedPost.caption);
        setTags(loadedPost.hashtags.map((item) => `#${item.hashtag.name}`));
        setIsCloseFriends(loadedPost.is_close_friends);
        setCommentsDisabled(loadedPost.comments_disabled);
      })
      .catch((error: unknown) => {
        if (cancelled) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "دریافت اطلاعات پست با خطا مواجه شد.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isOpen, postId, reloadKey]);

  function handleNextStep() {
    if (loading || loadError) return;

    if (currentStep === "media") {
      setCurrentStep("size");
      return;
    }

    if (currentStep === "size") {
      setCurrentStep("description");
    }
  }

  function handleBackStep() {
    if (currentStep === "description") {
      setCurrentStep("size");
      return;
    }

    if (currentStep === "size") {
      setCurrentStep("media");
    }
  }

  async function handleSave() {
    if (isSubmitting || submitSuccess || !post) return;

    const trimmedCaption = caption.trim();

    if (!trimmedCaption) {
      setSubmitError("توضیح پست نمی‌تواند خالی باشد.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");
    setSubmitSuccess(false);

    try {
      const result = await updatePost(
        post.id,
        trimmedCaption,
        tags,
        isCloseFriends,
        commentsDisabled,
      );

      setSubmitSuccess(true);
      onPostUpdated?.(result.data);
      onClose();
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "ذخیره تغییرات با خطا مواجه شد.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function getStepBarClass(step: EditPostStep) {
    if (currentStep === step) return "current-bar";

    if (
      (step === "media" && currentStep !== "media") ||
      (step === "size" && currentStep === "description")
    ) {
      return "completed-bar";
    }

    return "future-bar";
  }

  function getStepLabelClass(step: EditPostStep) {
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
    if (loading) {
      return (
        <div className="flex flex-1 items-center justify-center p-6 text-sm text-[#70655E]">
          در حال بارگذاری پست…
        </div>
      );
    }

    if (loadError) {
      return (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
          <p className="text-sm text-red-600">{loadError}</p>

          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="rounded-full bg-[#B94418] px-4 py-2 text-sm font-bold text-white"
          >
            تلاش دوباره
          </button>
        </div>
      );
    }

    if (!post) return null;

    if (currentStep === "media") {
      return <EditMediaStep media={post.media} />;
    }

    if (currentStep === "size") {
      return <EditSizeStep media={post.media} />;
    }

    return (
      <EditDescriptionStep
        media={post.media}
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

  const canContinue =
    !loading &&
    !loadError &&
    !isSubmitting &&
    !submitSuccess &&
    (currentStep !== "description" || caption.trim().length > 0);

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
                currentStep === "description" ? handleSave : handleNextStep
              }
              disabled={!canContinue}
            >
              {isSubmitting
                ? "در حال ذخیره..."
                : submitSuccess
                  ? "ذخیره شد"
                  : currentStep === "description"
                    ? "ذخیره تغییرات"
                    : "ادامه"}
            </button>

            <div className="topbar-spacer" />

            <div className="studio-title">
              <h2>ویرایش پست</h2>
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

        {submitError && (
          <p role="alert" className="px-4 py-2 text-sm text-red-600">
            {submitError}
          </p>
        )}

        {submitSuccess && (
          <p role="status" className="px-4 py-2 text-sm text-green-600">
            تغییرات پست با موفقیت ذخیره شد.
          </p>
        )}

        <div className="flex flex-col flex-1 min-h-0 overflow-x-hidden overflow-y-auto">
          {renderStepContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default EditPostModal;
