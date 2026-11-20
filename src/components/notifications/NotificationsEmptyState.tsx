import { Bell } from "lucide-react";

interface NotificationsEmptyStateProps {
  isFiltered?: boolean;
}

export function NotificationsEmptyState({
  isFiltered = false,
}: NotificationsEmptyStateProps) {
  const title = isFiltered
    ? "اعلانی با این فیلترها پیدا نشد"
    : "اعلان تازه‌ای نیست";

  const description = isFiltered
    ? "برای دیدن اعلان‌های دیگر، فیلترها را تغییر بده."
    : "وقتی کسی پستت را بپسندد یا با تو تعامل کند، اینجا باخبر می‌شوی.";

  return (
    <div
      dir="rtl"
      role="status"
      className="flex flex-col items-center gap-3 px-6 py-16 text-center"
    >
      <div className="flex size-16 items-center justify-center rounded-full bg-[#F8F7F5]">
        <Bell
          aria-hidden="true"
          className="size-7 text-[#57534E]"
          strokeWidth={1.5}
        />
      </div>

      <h2 className="text-base font-bold text-[#292524]">
        {title}
      </h2>

      <p className="max-w-sm text-sm leading-7 text-[#78716C]">
        {description}
      </p>
    </div>
  );
}
