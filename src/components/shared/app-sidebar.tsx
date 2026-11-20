import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import MenuItem from "./MenuItem";
import { useEffect, useState } from "react";
import { navigationDesktopItems } from "./navigationDesktopItems";
import { useNavigate, useLocation } from "react-router";
import { LogOut } from "lucide-react";
import type { AppSidebarProps } from "@/types/newpost";
import { userProfileInfo } from "@/api/profile";
import { readProfile } from "@/lib/utils";
import { PROFILE_UPDATED_EVENT } from "@/lib/profileEvents";
import { clearToken, LOGIN_PATH } from "@/lib/auth";
import unknownFace from "@/assets/unknown-face.jpg";
import { getNotifications } from "@/api/notifications";
import { NOTIFICATIONS_UPDATED_EVENT } from "@/lib/notificationEvents";

type SidebarUser = ReturnType<typeof readProfile>;

export function AppSidebar({ onCreatePost }: AppSidebarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [user, setUser] = useState<SidebarUser | null>(null);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);

  useEffect(() => {
    let ignore = false;

    const loadUser = () => {
      userProfileInfo()
        .then((data) => {
          if (!ignore) setUser(readProfile(data));
        })
        .catch((err) => console.error(err));
    };

    loadUser();
    window.addEventListener(PROFILE_UPDATED_EVENT, loadUser);

    return () => {
      ignore = true;
      window.removeEventListener(PROFILE_UPDATED_EVENT, loadUser);
    };
  }, []);

  useEffect(() => {
    let disposed = false;
    let controller: AbortController | null = null;

    function loadUnreadCount() {
      controller?.abort();
      const requestController = new AbortController();
      controller = requestController;

      getNotifications(requestController.signal)
        .then(({ result }) => {
          if (!disposed) {
            setUnreadNotificationCount(
              result.filter((notification) => !notification.is_read).length,
            );
          }
        })
        .catch((error: unknown) => {
          if (!disposed && !requestController.signal.aborted) {
            console.error("Failed to load unread notification count", error);
          }
        });
    }

    loadUnreadCount();
    window.addEventListener(NOTIFICATIONS_UPDATED_EVENT, loadUnreadCount);

    return () => {
      disposed = true;
      controller?.abort();
      window.removeEventListener(NOTIFICATIONS_UPDATED_EVENT, loadUnreadCount);
    };
  }, []);

  const handleLogout = () => {
    clearToken();
    navigate(LOGIN_PATH, { replace: true });
  };
  return (
    <div className="sticky top-4 mt-4 mr-4 flex h-[min(730px,calc(100vh-32px))] w-[244px] shrink-0 flex-col gap-1 self-start overflow-hidden rounded-[32px] border p-3 bg-[#FFFFFF94]">
      {" "}
      <Sidebar collapsible="none" className="h-full w-full bg-transparent">
        <SidebarHeader className="w-[218px] h-[52px] px-4 py-3 gap-[10px] opacity-100">
          <div className="flex items-center gap-2">
            <img src="/icons/Logo.svg" alt="" width={36} height={36} />
            <span
              className="text-[21px] font-extrabold"
              style={{ color: "#1F1A17" }}
            >
              کالج‌گرام
            </span>
          </div>
        </SidebarHeader>

        <div className="h-px w-full shrink-0" />

        <div className="h-4 shrink-0" />

        <SidebarContent className="flex-1 min-h-0 overflow-hidden">
          <SidebarGroup className="w-full p-0">
            {navigationDesktopItems.map((item) => {
              return (
                <MenuItem
                  key={item.title}
                  title={item.title}
                  icon={item.icon}
                  isSelected={!!item.path && pathname === item.path}
                  badge={
                    item.path === "/notification"
                      ? unreadNotificationCount
                      : undefined
                  }
                  onClick={() => {
                    if (item.path) navigate(item.path);
                  }}
                />
              );
            })}
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="mt-auto gap-2 p-0">
          <div className="h-px w-full bg-[#E8DED7]" />

          <div className="flex h-[44px] items-center gap-3 px-3">
            <button
              type="button"
              onClick={() => navigate("/profile")}
              className="flex min-w-0 flex-1 items-center gap-3 text-right cursor-pointer"
            >
              <img
                src={user?.picture || unknownFace}
                alt="عکس پروفایل"
                className="h-9 w-9 shrink-0 rounded-full object-cover"
              />

              <div className="flex min-w-0 flex-col">
                <span className="truncate text-[12px] font-bold text-[#1F1A17]">
                  {user ? user.displayName || user.userName : ""}
                </span>

                <span className="truncate text-[11px] text-[#70655E]">
                  {user ? `@${user.userName}` : ""}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              title="خروج"
              aria-label="خروج از حساب"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#70655E] hover:bg-[#F6DCD3] hover:text-[#BC4318] cursor-pointer"
            >
              <LogOut className="h-[18px] w-[18px]" />
            </button>
          </div>

          <button
            type="button"
            onClick={onCreatePost}
            className="flex h-[47px] w-full items-center justify-center gap-2 rounded-full bg-[#BC4318] text-sm font-bold text-white"
          >
            <span>+</span>
            <span>ساخت</span>
          </button>
        </SidebarFooter>
      </Sidebar>
    </div>
  );
}
