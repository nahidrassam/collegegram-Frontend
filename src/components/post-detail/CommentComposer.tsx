import { useState, type FormEvent, type Ref } from "react";
import { Send, X } from "lucide-react";
import type { PostComment } from "@/types/postDetail";

interface Props {
  disabled: boolean;
  submitting?: boolean;
  replyTo?: PostComment | null;
  onCancelReply?: () => void;
  onSubmit?: (content: string) => Promise<boolean>;
  inputRef?: Ref<HTMLInputElement>;
}

export function CommentComposer({
  disabled,
  submitting = false,
  replyTo = null,
  onCancelReply,
  onSubmit,
  inputRef,
}: Props) {
  const [content, setContent] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmed = content.trim();
    if (
      !trimmed ||
      disabled ||
      submitting ||
      !onSubmit ||
      trimmed.length > 2000
    ) {
      return;
    }

    const submitted = await onSubmit(trimmed);
    if (submitted) setContent("");
  }

  const replyName = replyTo
    ? replyTo.author.display_name || replyTo.author.user_name
    : null;

  return (
    <form
      onSubmit={handleSubmit}
      dir="rtl"
      className="shrink-0 border-t border-[#EBE2DA] px-4 py-2"
    >
      {replyTo && (
        <div className="mb-2 flex items-center justify-between text-xs text-[#70655E]">
          <span>پاسخ به {replyName}</span>
          <button
            type="button"
            onClick={onCancelReply}
            aria-label="لغو پاسخ"
            className="flex size-7 items-center justify-center"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>
      )}

      <div className="flex items-center gap-3">
        <input
          ref={inputRef}
          value={content}
          onChange={(event) => setContent(event.target.value)}
          disabled={disabled || submitting}
          maxLength={2000}
          aria-label={replyTo ? "نوشتن پاسخ" : "نوشتن دیدگاه"}
          placeholder={
            disabled ? "دیدگاه برای این پست بسته است" : "یک دیدگاه بنویس…"
          }
          className="h-11 min-w-0 flex-1 rounded-full border border-[#E8DCD2] bg-[#FAF5F0] px-4 text-sm outline-none focus:border-[#B94418] disabled:opacity-60"
        />

        <button
          type="submit"
          disabled={
            disabled || submitting || !content.trim() || !onSubmit
          }
          aria-label={replyTo ? "ارسال پاسخ" : "ارسال دیدگاه"}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#B94418] text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Send aria-hidden="true" className="size-5" />
        </button>
      </div>
    </form>
  );
}
