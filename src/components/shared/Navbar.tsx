import { Bell } from "lucide-react";
import { NavLink } from "react-router";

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

      <NavLink
        to="/notification"
        aria-label="رفتن به اعلان‌ها"
        className={({ isActive }) =>
          [
            "flex items-center justify-center rounded-full p-2",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-[#C44A21]",
            isActive
              ? "bg-[#F9DCCF] text-[#C44A21]"
              : "text-[#57534E]",
          ].join(" ")
        }
      >
        <Bell aria-hidden="true" />
      </NavLink>
    </nav>
  );
}
