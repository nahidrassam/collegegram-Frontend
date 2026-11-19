import type {
  NotificationFilters as NotificationFiltersValue,
  NotificationTypeFilter,
  NotificationReadFilter,
} from "@/types/notification";

interface NotificationFiltersProps {
  value: NotificationFiltersValue;
  onChange: (filters: NotificationFiltersValue) => void;
}

const typeOptions: {
  value: NotificationTypeFilter;
  label: string;
}[] = [
  { value: "ALL", label: "همه" },
  { value: "FOLLOW", label: "دنبال‌کردن" },
  { value: "FOLLOW_REQUEST", label: "درخواست دنبال‌کردن" },
  { value: "LIKE", label: "پسندها" },
  { value: "COMMENT", label: "دیدگاه‌ها" },
  { value: "MENTION", label: "منشن‌ها" },
];

const readOptions: {
  value: NotificationReadFilter;
  label: string;
}[] = [
  { value: "ALL", label: "همه" },
  { value: "UNREAD", label: "خوانده‌نشده" },
  { value: "READ", label: "خوانده‌شده" },
];

function getButtonClassName(isSelected: boolean): string {
  return [
    "shrink-0 rounded-full px-4 py-2 text-sm",
    "transition-colors",
    "focus-visible:outline-none focus-visible:ring-2",
    "focus-visible:ring-[#C44A21] focus-visible:ring-offset-2",
    isSelected
      ? "bg-white font-bold text-[#292524] shadow-sm"
      : "text-[#78716C] hover:bg-white/60",
  ].join(" ");
}

export function NotificationFilters({
  value,
  onChange,
}: NotificationFiltersProps) {
  return (
    <div dir="rtl" className="flex min-w-0 flex-col gap-3">
      <div
        role="group"
        aria-label="فیلتر بر اساس نوع اعلان"
        className="flex max-w-full gap-1 overflow-x-auto rounded-3xl border border-[#E6E2DC] bg-[#FAF5F0] p-1"
      >
        {typeOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value.type === option.value}
            className={getButtonClassName(value.type === option.value)}
            onClick={() =>
              onChange({
                ...value,
                type: option.value,
              })
            }
          >
            {option.label}
          </button>
        ))}
      </div>

      <div
        role="group"
        aria-label="فیلتر بر اساس وضعیت خوانده‌شدن"
        className="flex max-w-full gap-1 self-start overflow-x-auto scrollbar-hide rounded-3xl border border-[#E6E2DC] bg-[#FAF5F0] p-1"
      >
        {readOptions.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value.readStatus === option.value}
            className={getButtonClassName(
              value.readStatus === option.value,
            )}
            onClick={() =>
              onChange({
                ...value,
                readStatus: option.value,
              })
            }
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
