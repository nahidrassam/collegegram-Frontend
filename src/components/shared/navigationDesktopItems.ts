import {
  House,
  Compass,
  Bell,
  Search,
  MessageCircle,
  User,
  Pencil,
} from "lucide-react";

export const navigationDesktopItems = [
  {
    path: "/home",
    title: "خانه",
    icon: House,
  },
  {
    path: "/search",
    title: "جست‌وجو",
    icon: Search,
  },
  {
    path: "/explore",
    title: "کاوش",
    icon: Compass,
  },
  {
    path: "/create",
    title: "پیام‌ها",
    icon: MessageCircle,
  },
  {
    path: "/notification",
    title: "اعلان‌ها",
    icon: Bell,
  },
  {
    path: "/profile",
    title: "پروفایل",
    icon: User,
  },
  // لینک موقت تست مودال ویرایش پست؛ بعد از اتصال به منوی اصلی حذف شود.
  {
    path: "/edit-post-test",
    title: "ویرایش پست (تست)",
    icon: Pencil,
  },
];
