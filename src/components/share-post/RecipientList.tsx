import { Check } from "lucide-react";
import { toAbsoluteUrl } from "@/lib/feed";
import type { ShareRecipient } from "@/types/sharePost";
import unknownFace from "@/assets/unknown-face.jpg";

interface RecipientListProps {
  recipients: ShareRecipient[];
  selectedIds: number[];
  onToggle: (recipientId: number) => void;
}

function recipientName(recipient: ShareRecipient): string {
  return recipient.profile?.display_name || recipient.user_name;
}

export function RecipientList({
  recipients,
  selectedIds,
  onToggle,
}: RecipientListProps) {
  if (recipients.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-[#78716C]">
        هنوز گفتگویی برای انتخاب مخاطب وجود ندارد
      </p>
    );
  }

  return (
    <div
      aria-label="انتخاب مخاطب برای ارسال پست"
      className="flex gap-4 overflow-x-auto px-1 py-2"
    >
      {recipients.map((recipient) => {
        const selected = selectedIds.includes(recipient.id);
        const avatar =
          toAbsoluteUrl(recipient.profile?.profile_pic) ?? unknownFace;

        return (
          <button
            key={recipient.id}
            type="button"
            aria-pressed={selected}
            aria-label={`${recipientName(recipient)}${
              selected ? "، انتخاب‌شده" : ""
            }`}
            onClick={() => onToggle(recipient.id)}
            className="flex w-14 shrink-0 flex-col items-center gap-2"
          >
            <span
              className={`relative rounded-full p-0.5 ${
                selected ? "ring-2 ring-[#B94418]" : ""
              }`}
            >
              <img
                src={avatar}
                alt=""
                className="size-12 rounded-full object-cover"
              />
              {selected && (
                <span className="absolute -bottom-0.5 -right-0.5 flex size-5 items-center justify-center rounded-full border-2 border-white bg-[#B94418] text-white">
                  <Check aria-hidden="true" className="size-3" />
                </span>
              )}
            </span>

            <span className="w-full truncate text-center text-xs text-[#1F1A17]">
              {recipientName(recipient)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
