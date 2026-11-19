import type { LucideIcon } from "lucide-react";

interface MenuItemProps {
  title: string;
  icon: LucideIcon;
  iconSize?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  isSelected: boolean;
  onClick: () => void;
  badge?: number;
}

export default function MenuItem({
  title,
  icon,
  iconSize = 22,
  fontSize = 14,
  fontWeight = 600,
  color = "#70655E",
  isSelected,
  onClick,
  badge,
}: MenuItemProps) {
  const Icon = icon;
  return (
    <button
      className={`
    flex h-[52px] w-[218px] items-center gap-[14px]
    rounded-full px-4
    ${isSelected ? "bg-[#F9DCCF]" : "bg-transparent"}
  `}
      onClick={onClick}
    >
      <Icon size={iconSize} className="shrink-0" />

      <span
        className="leading-[28px]"
        style={{
          fontSize,
          fontWeight,
          color: isSelected ? "#000000" : "#70655E",
        }}
      >
        {title}
      </span>

      {!!badge && badge > 0 && (
        <span
          aria-label={`${badge.toLocaleString("fa-IR")} اعلان خوانده‌نشده`}
          className="ms-auto inline-flex min-w-7 items-center justify-center rounded-full bg-[#C44A21] px-2 py-1 text-xs font-bold text-white"
        >
          {badge > 999 ? "+۹۹۹" : badge.toLocaleString("fa-IR")}
        </span>
      )}
    </button>
  );
}
