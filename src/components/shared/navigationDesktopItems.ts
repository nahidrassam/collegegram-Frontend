import {
  House,
  Compass,
  Bell,
  Search,
  MessageCircle,
  User,
} from "lucide-react";

export const navigationDesktopItems = [
  {
    path: "", // صفحه خانه هنوز ساخته نشده؛ با کلیک جایی نمی‌رود
    title: "خانه",
    icon: House,
  },
  {
    path: "/Search",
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
    path: "/notifications",
    title: "اعلان‌ها",
    icon: Bell,
  },
  {
    path: "/profile",
    title: "پروفایل",
    icon: User,
  },
];
