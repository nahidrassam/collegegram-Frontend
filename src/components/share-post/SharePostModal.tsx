import { useEffect, useRef, useState } from "react";
import { Bookmark, Check, Link2, Send, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type {
  ShareFailureReason,
  ShareRecipient,
  ShareRecipientResult,
} from "@/types/sharePost";
import { MAX_SHARE_RECIPIENTS } from "@/types/sharePost";
import { RecipientList } from "./RecipientList";
import { SharePostToast, useSharePostToast } from "./SharePostToast";
import { useSharePostRecipients } from "./useSharePostRecipients";
import { useSharePostSender } from "./useSharePostSender";
import { useSharePostModalActions } from "./useSharePostModalActions";

interface SharePostModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  postId: number;
  isCloseFriends: boolean;
  isSaved: boolean;
}

const failureLabels: Record<ShareFailureReason, string> = {
  SELF: "امکان ارسال پست به خودت وجود ندارد",
  NO_CONVERSATION: "گفتگوی موجودی با این مخاطب پیدا نشد",
  NO_ACCESS: "این مخاطب اجازه‌ی دیدن پست را ندارد",
  BLOCKED: "به‌دلیل مسدودبودن، پست ارسال نشد",
};

function recipientName(recipient: ShareRecipient): string {
  return recipient.profile?.display_name || recipient.user_name;
}

function getSendLabel(recipients: ShareRecipient[]): string {
  if (recipients.length === 1) {
    return `ارسال برای ${recipientName(recipients[0])}`;
  }

  return `ارسال برای ${new Intl.NumberFormat("fa-IR").format(
    recipients.length,
  )} مخاطب`;
}

function getRecipientLabel(
  result: ShareRecipientResult,
  recipients: ShareRecipient[],
): string {
  const recipient = recipients.find((item) => item.id === result.recipientId);

  return recipient
    ? recipientName(recipient)
    : `کاربر ${new Intl.NumberFormat("fa-IR").format(result.recipientId)}`;
}

export function SharePostModal({
  open,
  onOpenChange,
  postId,
  isCloseFriends,
  isSaved: initialIsSaved,
}: SharePostModalProps) {
  const [hasSendError, setHasSendError] = useState(false);
  const {
    recipients,
    selectedIds,
    selectedRecipients,
    isLoading,
    error,
    toggleRecipient,
  } = useSharePostRecipients(open && !isCloseFriends);
  const { isSending, results, send, clearResults } =
    useSharePostSender(postId, open);
  const { toast, toastVisible, showToast } = useSharePostToast();
  const currentPostId = useRef(postId);
  currentPostId.current = postId;
  const {
    postLink,
    isSaved,
    isSaving,
    isCopying,
    copyLink,
    toggleSave,
  } = useSharePostModalActions({
    postId,
    initialIsSaved,
    showToast,
  });

  useEffect(() => {
    if (open) return;
    clearResults();
    setHasSendError(false);
  }, [open, clearResults]);

  function handleToggleRecipient(recipientId: number) {
    if (
      !selectedIds.includes(recipientId) &&
      selectedIds.length >= MAX_SHARE_RECIPIENTS
    ) {
      showToast(
        `حداکثر ${new Intl.NumberFormat("fa-IR").format(
          MAX_SHARE_RECIPIENTS,
        )} مخاطب قابل انتخاب است`,
        "error",
      );
      return;
    }

    clearResults();
    setHasSendError(false);
    toggleRecipient(recipientId);
  }

  async function handleSend() {
    if (isCloseFriends || isSending || selectedIds.length === 0) return;

    const requestPostId = postId;
    setHasSendError(false);

    try {
      const sendResults = await send(selectedIds);
      if (!sendResults || currentPostId.current !== requestPostId) return;

      const sentCount = sendResults.filter((result) => result.sent).length;
      const failedCount = sendResults.length - sentCount;

      if (failedCount === 0 && sentCount === selectedRecipients.length) {
        const message =
          selectedRecipients.length === 1
            ? `پست برای ${recipientName(selectedRecipients[0])} ارسال شد`
            : `پست برای ${new Intl.NumberFormat("fa-IR").format(
                sentCount,
              )} مخاطب ارسال شد`;

        showToast(message);
        onOpenChange(false);
        return;
      }

      if (sentCount === 0) {
        showToast("پست برای هیچ‌کدام از مخاطبان ارسال نشد", "error");
      } else {
        showToast(
          `پست برای ${new Intl.NumberFormat("fa-IR").format(
            sentCount,
          )} نفر ارسال شد؛ ${new Intl.NumberFormat("fa-IR").format(
            failedCount,
          )} نفر دریافت نکردند`,
          "error",
        );
      }
    } catch {
      if (currentPostId.current !== requestPostId) return;
      setHasSendError(true);
      showToast("ارسال پست با خطا روبه‌رو شد. دوباره تلاش کن.", "error");
    }
  }

  return (
    <>
      <Dialog
        open={open && !isCloseFriends}
        onOpenChange={onOpenChange}
      >
        <DialogContent
          dir="rtl"
          className="
            fixed z-50 bottom-0 top-auto left-0
            w-full max-w-none translate-x-0 translate-y-0
            overflow-hidden rounded-t-[28px] rounded-b-none
            border-[#EBE2DA] bg-white p-0
            md:left-1/2 md:top-1/2 md:bottom-auto
            md:w-[calc(100%-2rem)] md:max-w-[500px]
            md:-translate-x-1/2 md:-translate-y-1/2
            md:rounded-[28px]
          "
        >
          <div className="flex max-h-[90dvh] flex-col overflow-y-auto md:max-h-[min(82vh,760px)]">
            <header className="border-b border-[#EBE2DA] px-5 pb-5 pt-3">
              <div
                aria-hidden="true"
                className="mx-auto mb-4 h-1 w-9 rounded-full bg-[#DED2C9] md:hidden"
              />

              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <DialogTitle className="text-[16px] font-bold text-[#1F1A17]">
                    ارسال پست
                  </DialogTitle>
                  <DialogDescription className="text-[13px] text-[#78716C]">
                    برای دوستانت بفرست یا لینکش را کپی کن.
                  </DialogDescription>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenChange(false)}
                  aria-label="بستن"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F7F3EF]"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </div>
            </header>

            <section className="px-4 py-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-bold text-[#1F1A17]">ارسال به</h3>
                <span className="text-xs text-[#78716C]">
                  {new Intl.NumberFormat("fa-IR").format(recipients.length)} نفر
                </span>
              </div>

              {isLoading ? (
                <p
                  role="status"
                  className="py-6 text-center text-sm text-[#78716C]"
                >
                  در حال دریافت مخاطبان…
                </p>
              ) : error ? (
                <p
                  role="alert"
                  className="py-6 text-center text-sm text-[#B3261E]"
                >
                  دریافت مخاطبان با خطا روبه‌رو شد. مودال را ببند و دوباره باز کن.
                </p>
              ) : (
                <RecipientList
                  recipients={recipients}
                  selectedIds={selectedIds}
                  onToggle={handleToggleRecipient}
                />
              )}
            </section>

            {results && (
              <section
                aria-label="نتیجه‌ی ارسال برای مخاطبان"
                className="mx-4 mb-3 rounded-xl border border-[#EBE2DA] bg-[#FAF6F2] p-3"
              >
                <ul className="flex flex-col gap-2">
                  {results.map((result) => (
                    <li
                      key={result.recipientId}
                      className="flex items-center gap-2 text-sm"
                    >
                      {result.sent ? (
                        <Check
                          aria-hidden="true"
                          className="size-4 shrink-0 text-[#18864B]"
                        />
                      ) : (
                        <X
                          aria-hidden="true"
                          className="size-4 shrink-0 text-[#B3261E]"
                        />
                      )}
                      <span className="font-semibold text-[#1F1A17]">
                        {getRecipientLabel(result, recipients)}
                      </span>
                      <span className="text-[#78716C]">
                        {result.sent
                          ? "ارسال شد"
                          : result.reason
                            ? failureLabels[result.reason]
                            : "ارسال نشد"}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {hasSendError && (
              <p role="alert" className="px-4 pb-2 text-sm text-[#B3261E]">
                درخواست ارسال انجام نشد؛ انتخاب مخاطبان باقی مانده است.
              </p>
            )}

            <div className="mx-4 flex min-w-0 items-center gap-3 rounded-xl border border-[#EBE2DA] bg-[#FAF6F2] px-3 py-3">
              <Link2
                aria-hidden="true"
                className="size-5 shrink-0 text-[#78716C]"
              />
              <span
                dir="ltr"
                className="min-w-0 flex-1 truncate text-sm text-[#1F1A17]"
              >
                {postLink}
              </span>
              <button
                type="button"
                onClick={copyLink}
                disabled={isCopying}
                className="shrink-0 text-sm font-bold text-[#B94418] disabled:cursor-wait disabled:opacity-60"
              >
                {isCopying ? "در حال کپی…" : "کپی"}
              </button>
            </div>

            <div className="flex justify-end px-4 py-3">
              <button
                type="button"
                onClick={toggleSave}
                disabled={isSaving}
                aria-pressed={isSaved}
                className="inline-flex items-center gap-2 rounded-full border border-[#E6D8CD] px-4 py-2 text-sm font-semibold text-[#1F1A17] disabled:opacity-60"
              >
                <span>{isSaved ? "ذخیره شده" : "ذخیره پست"}</span>
                <Bookmark
                  aria-hidden="true"
                  className={`size-4 ${isSaved ? "fill-[#1F1A17]" : ""}`}
                />
              </button>
            </div>

            {selectedRecipients.length > 0 && (
              <footer className="border-t border-[#EBE2DA] p-4">
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={isSending}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#B94418] px-5 py-3.5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
                >
                  <span>
                    {isSending
                      ? "در حال ارسال…"
                      : getSendLabel(selectedRecipients)}
                  </span>
                  <Send aria-hidden="true" className="size-5" />
                </button>
              </footer>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {toast && (
        <SharePostToast
          message={toast.message}
          tone={toast.tone}
          visible={toastVisible}
        />
      )}
    </>
  );
}
