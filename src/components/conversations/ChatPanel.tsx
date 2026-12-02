import type {
  Conversation,
  Message,
  SendMessageRequest,
} from "@/types/message";
import { ArrowRight, Paperclip, Send, Smile, X } from "lucide-react";
import { toAbsoluteUrl } from "@/lib/feed";
import { useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";

interface Props {
  conversation: Conversation | null;
  messages: Message[];
  messagesLoading: boolean;
  messagesError: string;
  onBack: () => void;
  currentUserId: number | null;
  isMobile: boolean;
  onSendMessage: (request: SendMessageRequest) => Promise<void>;
}

export function ChatPanel({
  conversation,
  messages,
  messagesLoading,
  messagesError,
  onBack,
  currentUserId,
  isMobile,
  onSendMessage,
}: Props) {
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);

  const emojis = ["😀", "😂", "🥰", "😍", "😊", "👍", "❤️", "🙏"];
  if (!conversation) {
    return (
      <div className="flex h-full flex-1 items-center justify-center bg-[#FAF8F6]">
        <p className="text-sm text-[#81766F]">
          برای شروع، یک گفت‌وگو انتخاب کن.
        </p>
      </div>
    );
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!conversation || sending) return;

    const trimmedText = text.trim();

    if (!image && !trimmedText) {
      setSendError("متن پیام را بنویس یا عکسی انتخاب کن");
      return;
    }

    const request: SendMessageRequest = image
      ? {
          receiver_id: conversation.otherUser.id,
          type: "IMAGE",
          image,
          ...(trimmedText ? { text: trimmedText } : {}),
        }
      : {
          receiver_id: conversation.otherUser.id,
          type: "TEXT",
          text: trimmedText,
        };

    setSending(true);
    setSendError("");

    try {
      await onSendMessage(request);
      setText("");
      setImage(null);
      setEmojiPickerOpen(false);

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }
    } catch (error) {
      setSendError(
        error instanceof Error ? error.message : "ارسال پیام ناموفق بود",
      );
    } finally {
      setSending(false);
    }
  }
  return (
    <div
      className={
        isMobile
          ? "fixed inset-0 z-[60] flex h-dvh w-full flex-col bg-white"
          : "flex h-full min-h-0 min-w-0 flex-1 flex-col bg-white"
      }
    >
      {" "}
      {/* Chat Header */}
      <div
        dir="rtl"
        className="flex items-center gap-3 border-b border-[#F0E2D9] p-4"
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="بازگشت به فهرست گفتگوها"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full hover:bg-[#FAF6F2]"
        >
          <ArrowRight size={20} />
        </button>

        {conversation.otherUser.profile?.profile_pic ? (
          <img
            src={toAbsoluteUrl(conversation.otherUser.profile.profile_pic)}
            alt={
              conversation.otherUser.profile.display_name ||
              conversation.otherUser.user_name
            }
            className="h-11 w-11 shrink-0 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#E8D6CB] font-bold text-[#8C3A20]">
            {(
              conversation.otherUser.profile?.display_name ||
              conversation.otherUser.user_name
            ).charAt(0)}
          </div>
        )}

        <div className="min-w-0">
          <h2 className="truncate font-bold text-[#292522]">
            {conversation.otherUser.profile?.display_name ||
              conversation.otherUser.user_name}
          </h2>
          <p className="truncate text-sm text-[#81766F]">
            @{conversation.otherUser.user_name}
          </p>
        </div>
      </div>
      {/* Messages Area */}
      <div className="flex min-h-0 flex-1 flex-col bg-[#FAF8F6]">
        {messagesLoading ? (
          <div className="m-auto text-sm text-[#81766F]">
            در حال بارگذاری پیام‌ها...
          </div>
        ) : messagesError ? (
          <div role="alert" className="m-auto text-sm text-red-600">
            {messagesError}
          </div>
        ) : messages.length === 0 ? (
          <div className="m-auto text-sm text-[#81766F]">
            هنوز پیامی در این گفتگو نیست.
          </div>
        ) : (
          <div
            dir="ltr"
            className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4"
          >
            {messages.map((message) => {
              const isMine =
                currentUserId !== null && message.sender_id === currentUserId;

              const time = new Intl.DateTimeFormat("fa-IR", {
                hour: "2-digit",
                minute: "2-digit",
              }).format(new Date(message.sent_at));

              return (
                <div
                  key={message.id}
                  className={`flex w-full ${
                    isMine ? "justify-end" : "justify-start"
                  }`}
                >
                  <article
                    dir="rtl"
                    className={`max-w-[80%] rounded-[18px] ${
                      isMine
                        ? "rounded-br-[4px] bg-[#B94418] px-3.5 py-2.5 text-white"
                        : "rounded-bl-[4px] bg-white px-3.5 py-2.5 text-[#292522]"
                    } ${
                      message.type === "STORY_REPLY"
                        ? "border-[6px] border-[#B94418]"
                        : ""
                    }`}
                  >
                    {message.image_url && (
                      <img
                        src={toAbsoluteUrl(message.image_url)}
                        alt="عکس پیام"
                        className="mb-2 max-h-80 max-w-full rounded-xl object-contain"
                      />
                    )}

                    {message.type === "STORY_REPLY" &&
                      message.story &&
                      new Date(message.story.expires_at) > new Date() && (
                        <div className="mb-1.5 w-full max-w-[220px]">
                          {message.story.media_url ? (
                            message.story.type === "VIDEO" ? (
                              <video
                                src={toAbsoluteUrl(message.story.media_url)}
                                controls
                                className="aspect-[9/16] w-full rounded-[10px] object-cover"
                              />
                            ) : (
                              <img
                                src={toAbsoluteUrl(message.story.media_url)}
                                alt="پیش‌نمایش استوری"
                                className="aspect-[9/16] w-full rounded-[10px] object-cover"
                              />
                            )
                          ) : (
                            <div className="flex aspect-[9/16] w-full items-center justify-center rounded-[10px] bg-gradient-to-br from-[#B94418] to-[#F1A46B] p-4 text-center text-white">
                              {message.story.text || "استوری متنی"}
                            </div>
                          )}
                        </div>
                      )}

                    {message.text && (
                      <p className="whitespace-pre-wrap break-words text-sm">
                        {message.text}
                      </p>
                    )}

                    {message.type === "POST" &&
                      (message.post ? (
                        <Link
                          to={`/posts/${message.post.id}`}
                          className="mt-2 block w-64 max-w-full overflow-hidden rounded-xl bg-white/10"
                        >
                          <div className="flex items-center gap-2 p-3">
                            {message.post.user.profile?.profile_pic ? (
                              <img
                                src={toAbsoluteUrl(
                                  message.post.user.profile.profile_pic,
                                )}
                                alt=""
                                className="size-8 rounded-full object-cover"
                              />
                            ) : (
                              <div className="grid size-8 place-items-center rounded-full bg-[#E8D6CB] text-sm font-bold text-[#8C3A20]">
                                {(
                                  message.post.user.profile?.display_name ||
                                  message.post.user.user_name
                                ).charAt(0)}
                              </div>
                            )}

                            <span className="truncate text-sm font-semibold">
                              {message.post.user.profile?.display_name ||
                                message.post.user.user_name}
                            </span>
                          </div>
                          {message.post.media[0] && (
                            <img
                              src={toAbsoluteUrl(
                                message.post.media[0].image_url,
                              )}
                              alt="پیش‌نمایش پست"
                              className="h-48 w-full object-cover"
                            />
                          )}

                          <div className="p-3">
                            <p className="line-clamp-3 whitespace-pre-wrap text-sm">
                              {message.post.caption || "این پست کپشن ندارد"}
                            </p>
                          </div>
                        </Link>
                      ) : (
                        <p className="mt-2 text-sm">
                          این پست دیگر در دسترس نیست.
                        </p>
                      ))}

                    <time
                      dateTime={message.sent_at}
                      className={`mt-1 block text-left text-[10px] ${
                        isMine ? "text-white/75" : "text-[#81766F]"
                      }`}
                    >
                      {time}
                    </time>
                  </article>
                </div>
              );
            })}
          </div>
        )}
      </div>
      <form
        onSubmit={handleSubmit}
        dir="rtl"
        className="relative shrink-0 border-t border-[#F0E2D9] bg-white p-3"
      >
        {emojiPickerOpen && (
          <div className="absolute bottom-full right-3 mb-2 grid grid-cols-4 gap-1 rounded-xl border border-[#F0E2D9] bg-white p-2 shadow-lg">
            {emojis.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => {
                  setText((current) => current + emoji);
                  setEmojiPickerOpen(false);
                }}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl hover:bg-[#FAF6F2]"
                aria-label={`افزودن ${emoji}`}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* ایموجی؛ اولین کنترل از سمت راست */}
          <button
            type="button"
            onClick={() => setEmojiPickerOpen((open) => !open)}
            aria-label="انتخاب ایموجی"
            aria-expanded={emojiPickerOpen}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#70655E] hover:bg-[#FAF6F2]"
          >
            <Smile size={22} />
          </button>

          {/* ورودی متن */}
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="پیامت را بنویس..."
            rows={1}
            className="max-h-28 min-h-10 min-w-0 flex-1 resize-y rounded-2xl border border-[#F0E2D9] bg-[#FAF8F6] px-4 py-2.5 text-sm outline-none focus:border-[#B94418]"
          />

          {/* ورودی فایل مخفی؛ دکمهٔ سنجاق آن را باز می‌کند */}
          <input
            ref={imageInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(event) => {
              setImage(event.target.files?.[0] ?? null);
              setSendError("");
            }}
          />

          {/* پیوست عکس */}
          <button
            type="button"
            onClick={() => imageInputRef.current?.click()}
            title={image?.name ?? "پیوست عکس"}
            aria-label={image ? `عکس انتخاب‌شده: ${image.name}` : "انتخاب عکس"}
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
              image
                ? "bg-[#FAE4D9] text-[#B94418]"
                : "text-[#70655E] hover:bg-[#FAF6F2]"
            }`}
          >
            <Paperclip size={21} />
          </button>

          {/* ارسال */}
          <button
            type="submit"
            disabled={sending || (!text.trim() && !image)}
            aria-label="ارسال پیام"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#B94418] text-white hover:bg-[#A43C16] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send size={19} />
          </button>
        </div>

        {image && (
          <div className="mt-2 flex items-center gap-2 text-xs text-[#70655E]">
            <span className="max-w-[240px] truncate">{image.name}</span>
            <button
              type="button"
              onClick={() => {
                setImage(null);
                if (imageInputRef.current) {
                  imageInputRef.current.value = "";
                }
              }}
              aria-label="حذف عکس انتخاب‌شده"
              className="flex h-6 w-6 items-center justify-center rounded-full hover:bg-[#FAF6F2]"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {sendError && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {sendError}
          </p>
        )}
      </form>
    </div>
  );
}
