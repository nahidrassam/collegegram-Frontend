import type {
  Conversation,
  Message,
  MessageType,
  SendMessageRequest,
} from "@/types/message";
import { ArrowRight } from "lucide-react";
import { toAbsoluteUrl } from "@/lib/feed";
import { useState, type FormEvent } from "react";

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
  const [messageType, setMessageType] = useState<MessageType>("TEXT");
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [postId, setPostId] = useState("");
  const [storyId, setStoryId] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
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

    setSending(true);
    setSendError("");

    try {
      let request: SendMessageRequest;

      switch (messageType) {
        case "TEXT":
          if (!text.trim()) {
            throw new Error("متن پیام را بنویس");
          }
          request = {
            receiver_id: conversation.otherUser.id,
            type: "TEXT",
            text: text.trim(),
          };
          break;

        case "IMAGE":
          if (!image) {
            throw new Error("برای پیام تصویری یک عکس انتخاب کن");
          }
          request = {
            receiver_id: conversation.otherUser.id,
            type: "IMAGE",
            image,
            ...(text.trim() ? { text: text.trim() } : {}),
          };
          break;

        case "POST": {
          const id = Number(postId);
          if (!Number.isInteger(id) || id <= 0) {
            throw new Error("شناسهٔ پست معتبر نیست");
          }
          request = {
            receiver_id: conversation.otherUser.id,
            type: "POST",
            post_id: id,
            ...(text.trim() ? { text: text.trim() } : {}),
          };
          break;
        }

        case "STORY_REPLY": {
          const id = Number(storyId);
          if (!Number.isInteger(id) || id <= 0 || !text.trim()) {
            throw new Error("شناسهٔ استوری و متن پاسخ لازم است");
          }
          request = {
            receiver_id: conversation.otherUser.id,
            type: "STORY_REPLY",
            story_id: id,
            text: text.trim(),
          };
          break;
        }
      }

      await onSendMessage(request);

      setText("");
      setImage(null);
      setPostId("");
      setStoryId("");
    } catch (error) {
      setSendError(
        error instanceof Error ? error.message : "ارسال پیام ناموفق بود",
      );
    } finally {
      setSending(false);
    }
  }
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col bg-white">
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
                    className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                      isMine
                        ? "rounded-br-md bg-[#B94418] text-white"
                        : "rounded-bl-md bg-white text-[#292522]"
                    }`}
                  >
                    {message.image_url && (
                      <img
                        src={toAbsoluteUrl(message.image_url)}
                        alt="عکس پیام"
                        className="mb-2 max-h-80 max-w-full rounded-xl object-contain"
                      />
                    )}

                    {message.text && (
                      <p className="whitespace-pre-wrap break-words text-sm">
                        {message.text}
                      </p>
                    )}

                    {!message.text && message.type === "POST" && (
                      <p className="text-sm">پست شمارهٔ {message.post_id}</p>
                    )}

                    {!message.text && message.type === "STORY_REPLY" && (
                      <p className="text-sm">پاسخ به استوری</p>
                    )}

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
    </div>
  );
}
