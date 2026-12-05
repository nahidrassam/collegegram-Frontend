import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { navigationItems } from "./navigationItems";
import { userProfileInfo } from "@/api/profile";
import { readProfile } from "@/lib/utils";
import { toAbsoluteUrl } from "@/lib/feed";
import { PROFILE_UPDATED_EVENT } from "@/lib/profileEvents";
import unknownFace from "@/assets/unknown-face.jpg";

interface BottomNavigationProps {
  onCreatePost?: () => void;
}

function BottomNavigation({ onCreatePost }: BottomNavigationProps) {
  const [profilePicture, setProfilePicture] = useState<string | undefined>();

  useEffect(() => {
    let active = true;

    const loadProfilePicture = () => {
      userProfileInfo()
        .then((profile) => {
          if (active) setProfilePicture(readProfile(profile).picture);
        })
        .catch((error: unknown) => {
          if (active) console.error("Failed to load profile picture", error);
        });
    };

    loadProfilePicture();
    window.addEventListener(PROFILE_UPDATED_EVENT, loadProfilePicture);

    return () => {
      active = false;
      window.removeEventListener(PROFILE_UPDATED_EVENT, loadProfilePicture);
    };
  }, []);

  return (
    <nav
      className="fixed bottom-3 left-1/2 z-50 -translate-x-1/2
                w-[90%] h-14 rounded-full
                bg-[#F8F3ED] shadow-lg
                flex items-center justify-around px-3"
    >
      {navigationItems.map((item, index) => {
        const Icon = item.icon;
        const isCreate = item.path === "/create";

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
          <NavLink
            key={item.path}
            to={item.path}
            end
            aria-label={item.path === "/profile" ? "پروفایل من" : undefined}
          >
            {({ isActive }) => (
              <div
                className={`flex items-center justify-center rounded-full p-3 ${
                  isActive ? "bg-red-500/15" : "bg-transparent"
                }`}
              >
                {item.path === "/profile" ? (
                  <img
                    src={toAbsoluteUrl(profilePicture) ?? unknownFace}
                    alt=""
                    className="size-[31px] rounded-full object-cover"
                  />
                ) : (
                  <Icon
                    size={23}
                    strokeWidth={2}
                    className={isActive ? "text-[#B94418]" : "text-gray-600"}
                  />
                )}
              </div>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default BottomNavigation;
