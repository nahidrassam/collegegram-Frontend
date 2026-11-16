import { House, Compass, Bell, Plus, User } from "lucide-react";

export const navigationItems = [
  {
    path: "", // صفحه خانه هنوز ساخته نشده؛ با کلیک جایی نمی‌رود
    icon: House,
  },
  {
    path: "/explore",
    icon: Compass,
  },
  {
    path: "/create",
    icon: Plus,
  },

  {
    path: "/notifications",
    icon: Bell,
  },
  {
    path: "/profile",
    icon: User,
  },
];
