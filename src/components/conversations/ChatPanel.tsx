import type {
  Conversation,
  Message,
  SendMessageRequest,
  ReplyPreviewContent,
} from "@/types/message";
import { ArrowRight, Paperclip, Reply, Send, Smile, X } from "lucide-react";
import { toAbsoluteUrl } from "@/lib/feed";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { ChatConnectionStatus } from "@/lib/chatSocket";
import { Link, useLocation } from "react-router";

interface Props {
  connectionStatus: ChatConnectionStatus;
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
  connectionStatus,
  conversation,
  messages,
  messagesLoading,
  messagesError,
  onBack,
  currentUserId,
  isMobile,
  onSendMessage,
}: Props) {
  const location = useLocation();
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [replyToId, setReplyToId] = useState<number | null>(null);
  const [replyTarget, setReplyTarget] = useState<Message | null>(null);
  const [messageMenu, setMessageMenu] = useState<{
    message: Message;
    x: number;
    y: number;
  } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const emojis = ["😀", "😂", "🥰", "😍", "😊", "👍", "❤️", "🙏"];
  if (!conversation) {
    return (
      <div className="flex h-full flex-1 items-center justify-center bg-[#FAF8F6]">
        <p className="text-sm text-[#81766F]">
          برای شروع، یک گفت‌وگو را انتخاب کن.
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
          reply_to_id: replyToId,
          type: "IMAGE",
          image,
          ...(trimmedText ? { text: trimmedText } : {}),
        }
      : {
          receiver_id: conversation.otherUser.id,
          reply_to_id: replyToId,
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
      setReplyToId(null);
      setReplyTarget(null);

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
  function openMessageMenu(message: Message, x: number, y: number) {
    const menuWidth = 160;
    const menuHeight = 48;

    setMessageMenu({
      message,
      x: Math.max(8, Math.min(x, window.innerWidth - menuWidth - 8)),
      y: Math.max(8, Math.min(y, window.innerHeight - menuHeight - 8)),
    });
  }

  function clearLongPressTimer() {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }
  function getReplyPreviewText(message: ReplyPreviewContent): string {
    if (message.text?.trim()) return message.text;
    if (message.image_url) return "عکس";
    if (message.type === "POST") return "پست به‌اشتراک‌گذاشته‌شده";
    if (message.type === "STORY_REPLY") return "پاسخ به استوری";
    return "پیام";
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
            {connectionStatus === "connected" ? `@${conversation.otherUser.user_name}`
              : connectionStatus === "connecting" ? "در حال اتصال..." : "ارتباط چت قطع است"}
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
                  onContextMenu={(event) => {
                    event.preventDefault();
                    openMessageMenu(message, event.clientX, event.clientY);
                  }}
                  onPointerDown={(event) => {
                    if (event.pointerType !== "touch") return;

                    pointerStartRef.current = {
                      x: event.clientX,
                      y: event.clientY,
                    };

                    const x = event.clientX;
                    const y = event.clientY;

                    longPressTimerRef.current = window.setTimeout(() => {
                      openMessageMenu(message, x, y);
                    }, 500);
                  }}
                  onPointerMove={(event) => {
                    if (!pointerStartRef.current) return;

                    const movedX = Math.abs(
                      event.clientX - pointerStartRef.current.x,
                    );
                    const movedY = Math.abs(
                      event.clientY - pointerStartRef.current.y,
                    );

                    if (movedX > 10 || movedY > 10) {
                      clearLongPressTimer();
                      pointerStartRef.current = null;
                    }
                  }}
                  onPointerUp={() => {
                    clearLongPressTimer();
                    pointerStartRef.current = null;
                  }}
                  onPointerCancel={() => {
                    clearLongPressTimer();
                    pointerStartRef.current = null;
                  }}
                  className="relative"
                >
                  <div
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
                      {message.reply_to && (
                        <div className="mb-2 rounded-lg border-r-2 border-[#B94418] bg-[#FCEDEA] px-2.5 py-2 text-[#6E4A42]">
                          <p className="text-xs font-semibold text-[#B94418]">
                            {message.reply_to.sender.id === currentUserId
                              ? "شما"
                              : message.reply_to.sender.profile?.display_name ||
                                message.reply_to.sender.user_name}
                          </p>

                          <p className="mt-0.5 truncate text-xs">
                            {getReplyPreviewText(message.reply_to)}
                          </p>
                        </div>
                      )}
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
                            state={{ backgroundLocation: location }}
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
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>
      {messageMenu && (
        <div
          className="fixed z-[100] min-w-30 rounded-lg border border-[#E8DED7] bg-white p-1 shadow-lg"
          style={{
            left: messageMenu.x,
            top: messageMenu.y,
          }}
        >
          <button
            type="button"
            onClick={() => {
              setReplyTarget(messageMenu.message);
              setReplyToId(messageMenu.message.id);
              setMessageMenu(null);
            }}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-right text-sm hover:bg-[#FAF6F2]"
          >
            <Reply size={16} aria-hidden="true" />
            <span>پاسخ</span>
          </button>
        </div>
      )}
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

        {replyTarget && (
          <div className="mb-3 flex min-w-0 items-center gap-2 rounded-xl bg-[#FCEDEA] p-3">
            <Reply
              aria-hidden="true"
              className="size-4 shrink-0 text-[#B94418]"
            />

            <div className="min-w-0 flex-1 border-r-2 border-[#B94418] pr-2">
              <p className="text-xs font-semibold text-[#B94418]">
                پاسخ به{" "}
                {replyTarget.sender_id === currentUserId
                  ? "شما"
                  : conversation.otherUser.profile?.display_name ||
                    conversation.otherUser.user_name}
              </p>

              <p className="truncate text-sm text-[#5F514D]">
                {getReplyPreviewText(replyTarget)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setReplyTarget(null);
                setReplyToId(null);
              }}
              aria-label="لغو پاسخ"
              className="grid size-7 shrink-0 place-items-center rounded-full text-[#70655E] hover:bg-white/70"
            >
              <X size={16} />
            </button>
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
            disabled={sending || (!image && connectionStatus !== "connected") || (!text.trim() && !image)}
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
