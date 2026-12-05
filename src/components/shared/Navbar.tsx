import { Bell } from "lucide-react";
import { NavLink } from "react-router";
import logocollegeram from "@/assets/logocollegeram.png";
import collegegeram from "@/assets/collegegeram.svg";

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
          src={logocollegeram}
          className="h-[22px] w-[28px]"
          alt=""
        />
        <img
          src={collegegeram}
          className="h-[22px] w-[67px]"
          alt=""
        />
      </div>

      <div className="flex flex-row items-center gap-1">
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
