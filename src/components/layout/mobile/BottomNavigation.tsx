import { NavLink } from "react-router";
import { navigationItems } from "./navigationItems";

function BottomNavigation() {
  return (
    <nav
      className="absolute bottom-3 left-1/2 -translate-x-1/2
                w-[90%] h-14 rounded-full
                bg-[#F8F3ED] shadow-lg
                flex items-center justify-around px-3"
    >
      {navigationItems.map((item) => {
        return (
          <NavLink key={item.path} to={item.path}>
            {({ isActive }) => {
              const Icon = item.icon;
              const isCreate = item.path === "/create";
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
      <img
        src="/images/Avatar.svg"
        alt="عکس پروفایل"
        className="h-9 w-9 rounded-full object-cover"
      />
    </nav>
  );
}

export default BottomNavigation;
