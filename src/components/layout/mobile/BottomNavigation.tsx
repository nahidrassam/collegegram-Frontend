import { NavLink } from "react-router";
import { navigationItems } from "./navigationItems";

interface BottomNavigationProps {
  onCreatePost?: () => void;
}

function BottomNavigation({ onCreatePost }: BottomNavigationProps) {
  return (
    <nav
      className="absolute bottom-3 left-1/2 -translate-x-1/2
                w-[90%] h-14 rounded-full
                bg-[#F8F3ED] shadow-lg
                flex items-center justify-around px-3"
    >
      {navigationItems.map((item, index) => {
        const Icon = item.icon;
        const isCreate = item.path === "/create";

        // دکمه‌ی ساخت پست: مثل دکمه‌ی «ساخت» سایدبار، مودال پست جدید را باز می‌کند
        if (isCreate) {
          return (
            <button
              key={item.path}
              type="button"
              onClick={onCreatePost}
              aria-label="ساخت پست جدید"
              className="flex items-center justify-center rounded-full p-3 bg-[#B94418] cursor-pointer"
            >
              <Icon size={30} strokeWidth={2} className="text-white" />
            </button>
          );
        }

        // آیتم بدون مسیر (مثل خانه): فقط آیکون، بدون لینک
        if (!item.path) {
          return (
            <button
              key={index}
              type="button"
              className="flex items-center justify-center rounded-full p-3 bg-transparent"
            >
              <Icon size={23} strokeWidth={2} className="text-gray-600" />
            </button>
          );
        }

        return (
          <NavLink key={item.path} to={item.path} end>
            {({ isActive }) => {
              return (
                <div
                  className={`flex items-center justify-center rounded-full p-3 ${
                    isCreate
                      ? "bg-[#B94418]"
                      : isActive
                        ? "bg-red-500/15"
                        : "bg-transparent"
                  }`}
                >
                  <Icon
                    size={isCreate ? 30 : 23}
                    strokeWidth={2}
                    className={
                      isCreate
                        ? "text-white"
                        : isActive
                          ? "text-[#B94418]"
                          : "text-gray-600"
                    }
                  />
                </div>
              );
            }}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default BottomNavigation;
