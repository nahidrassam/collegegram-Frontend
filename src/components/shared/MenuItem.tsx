interface MenuItemProps {
  title: string;
  icon: string;
  iconSize?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  isSelected: boolean;
  onClick: () => void;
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
}: MenuItemProps) {
  return (
    <button
      className={`
    flex h-[52px] w-[218px] items-center gap-[14px]
    rounded-full px-4
    ${isSelected ? "bg-[#F9DCCF]" : "bg-transparent"}
  `}
      onClick={onClick}
    >
      <img
        src={icon}
        alt=""
        style={{
          width: iconSize,
          height: iconSize,
        }}
        className="shrink-0"
      />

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
    </button>
  );
}
