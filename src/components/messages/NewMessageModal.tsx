import { useMemo, useState } from "react";
import { Search, Send, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { toAbsoluteUrl } from "@/lib/feed";
import unknownFace from "@/assets/unknown-face.jpg";
import type { MessageRecipient } from "@/types/message";
import { MAX_MESSAGE_LENGTH } from "@/types/message";
import { sendMessage } from "@/api/messages";
import { notifyMessagesUpdated } from "@/lib/messageEvents";
import {
  SharePostToast,
  useSharePostToast,
} from "@/components/share-post/SharePostToast";
import { useNewMessageRecipients } from "./useNewMessageRecipients";

interface NewMessageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function recipientName(recipient: MessageRecipient): string {
  return recipient.display_name || recipient.user_name;
}

export function NewMessageModal({
  open,
  onOpenChange,
}: NewMessageModalProps) {
  const { recipients, isLoading, error } = useNewMessageRecipients(open);
  const { toast, toastVisible, showToast } = useSharePostToast();

  const [searchQuery, setSearchQuery] = useState("");
  const [selected, setSelected] = useState<MessageRecipient | null>(null);
  const [text, setText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);

  const filteredRecipients = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return recipients;

    return recipients.filter(
      (recipient) =>
        (recipient.display_name ?? "").toLowerCase().includes(query) ||
        recipient.user_name.toLowerCase().includes(query),
    );
  }, [recipients, searchQuery]);

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setSearchQuery("");
      setSelected(null);
      setText("");
      setSendError(null);
    }
    onOpenChange(nextOpen);
  }

  function handleSelect(recipient: MessageRecipient) {
    setSelected(recipient);
    setText("");
    setSendError(null);
  }

  async function handleSend() {
    if (!selected || isSending) return;

    const trimmed = text.trim();
    if (!trimmed) return;

    const requestRecipient = selected;
    setSendError(null);
    setIsSending(true);

    try {
      await sendMessage({ recipientId: requestRecipient.id, text: trimmed });
      showToast(`پیام برای ${recipientName(requestRecipient)} ارسال شد`);
      notifyMessagesUpdated();
      handleOpenChange(false);
    } catch (sendFailure) {
      setSendError(
        sendFailure instanceof Error
          ? sendFailure.message
          : "ارسال پیام با خطا روبه‌رو شد",
      );
      showToast("ارسال پیام انجام نشد", "error");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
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
          <div className="flex max-h-[90dvh] flex-col overflow-hidden md:max-h-[min(82vh,760px)]">
            <header className="shrink-0 border-b border-[#EBE2DA] px-5 pb-5 pt-3">
              <div
                aria-hidden="true"
                className="mx-auto mb-4 h-1 w-9 rounded-full bg-[#DED2C9] md:hidden"
              />

              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <DialogTitle className="text-[16px] font-bold text-[#1F1A17]">
                    پیام تازه
                  </DialogTitle>
                  <DialogDescription className="text-[13px] text-[#78716C]">
                    یک نفر را انتخاب کن و گفت‌و‌گو را شروع کن
                  </DialogDescription>
                </div>

                <button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  aria-label="بستن"
                  className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#F7F3EF]"
                >
                  <X aria-hidden="true" className="size-5" />
                </button>
              </div>
            </header>

            <section className="shrink-0 px-4 pt-4">
              <div className="flex items-center gap-2 rounded-xl border border-[#EBE2DA] bg-[#FAF6F2] px-3 py-2.5">
                <Search
                  aria-hidden="true"
                  className="size-5 shrink-0 text-[#78716C]"
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="جست‌وجو بر اساس نام یا نام کاربری..."
                  aria-label="جست‌وجوی مخاطب"
                  maxLength={100}
                  className="min-w-0 flex-1 bg-transparent text-sm text-[#1F1A17] outline-none placeholder:text-[#A8A29E]"
                />
              </div>
            </section>

            <section className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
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
              ) : filteredRecipients.length === 0 ? (
                <p className="py-6 text-center text-sm text-[#78716C]">
                  {recipients.length === 0
                    ? "هنوز کسی را دنبال نکرده‌ای"
                    : "مخاطبی با این جست‌وجو پیدا نشد"}
                </p>
              ) : (
                <ul className="flex flex-col">
                  {filteredRecipients.map((recipient) => {
                    const avatar =
                      toAbsoluteUrl(recipient.profile_pic) ?? unknownFace;
                    const isSelected = selected?.id === recipient.id;

                    return (
                      <li
                        key={recipient.id}
                        className={`flex items-center gap-3 border-b border-[#EBE2DA] px-1 py-3 last:border-b-0 ${
                          isSelected ? "bg-[#FDF5F1]" : ""
                        }`}
                      >
                        <img
                          src={avatar}
                          alt=""
                          className="size-12 shrink-0 rounded-full object-cover"
                        />

                        <div className="min-w-0 flex-1 text-right">
                          <p className="truncate text-sm font-semibold text-[#1F1A17]">
                            {recipientName(recipient)}
                          </p>
                          <p className="truncate text-sm text-[#78716C]">
                            <span dir="ltr">@{recipient.user_name}</span>
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleSelect(recipient)}
                          className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                            isSelected
                              ? "border-[#B94418] bg-[#B94418] text-white"
                              : "border-[#B94418] text-[#B94418] hover:bg-[#B94418] hover:text-white"
                          }`}
                        >
                          پیام
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {selected && (
              <footer className="shrink-0 border-t border-[#EBE2DA] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#1F1A17]">
                    ارسال به {recipientName(selected)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="text-sm font-bold text-[#B94418]"
                  >
                    تغییر مخاطب
                  </button>
                </div>

                <textarea
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  maxLength={MAX_MESSAGE_LENGTH}
                  placeholder="پیامت را بنویس…"
                  aria-label="متن پیام"
                  rows={3}
                  className="w-full resize-none rounded-xl border border-[#EBE2DA] bg-[#FAF6F2] px-3 py-2.5 text-sm text-[#1F1A17] outline-none placeholder:text-[#A8A29E] focus:border-[#B94418]"
                />

                {sendError && (
                  <p role="alert" className="mt-2 text-sm text-[#B3261E]">
                    {sendError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleSend}
                  disabled={isSending || !text.trim()}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#B94418] px-5 py-3.5 text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60"
                >
                  <span>{isSending ? "در حال ارسال…" : "ارسال پیام"}</span>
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
