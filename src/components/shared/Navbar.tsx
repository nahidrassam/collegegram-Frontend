import { Bell, Pencil } from "lucide-react";
import { NavLink } from "react-router";

const navbarIconLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    "flex items-center justify-center rounded-full p-2",
    "focus-visible:outline-none focus-visible:ring-2",
    "focus-visible:ring-[#C44A21]",
    isActive ? "bg-[#F9DCCF] text-[#C44A21]" : "text-[#57534E]",
  ].join(" ");

export function Navbar() {
  return (
    <nav className="flex flex-row justify-between border-b px-6 py-5">
      <div className="flex flex-row">
        <img
          src="/src/assets/logocollegeram.png"
          className="h-[22px] w-[28px]"
          alt=""
        />
        <img
          src="/src/assets/collegegeram.svg"
          className="h-[22px] w-[67px]"
          alt=""
        />
      </div>

      <div className="flex flex-row items-center gap-1">
        {/* لینک موقت تست مودال ویرایش پست؛ بعد از اتصال به منوی اصلی حذف شود. */}
        <NavLink
          to="/edit-post-test"
          aria-label="تست ویرایش پست"
          className={navbarIconLinkClass}
        >
          <Pencil aria-hidden="true" />
        </NavLink>

        <NavLink
          to="/notification"
          aria-label="رفتن به اعلان‌ها"
          className={navbarIconLinkClass}
        >
          <Bell aria-hidden="true" />
        </NavLink>
      </div>
    </nav>
  );
}
