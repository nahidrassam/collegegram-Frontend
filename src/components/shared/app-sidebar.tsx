import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import MenuItem from "./MenuItem";
import { useState } from "react";
import { navigationDesktopItems } from "./navigationDesktopItems";
import { useNavigate, useLocation } from "react-router";
import type { AppSidebarProps } from "@/types/newpost";
export function AppSidebar({ onCreatePost }: AppSidebarProps) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return (
    <div className="mt-4 mr-4 flex h-[min(730px,calc(100vh-32px))] w-[244px] shrink-0 flex-col gap-1 overflow-hidden rounded-[32px] border p-3 bg-[#FFFFFF94]">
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
                  key={item.path}
                  title={item.title}
                  icon={item.icon}
                  isSelected={pathname === item.path}
                  onClick={() => navigate(item.path)}
                />
              );
            })}
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="mt-auto gap-2 p-0">
          <div className="h-px w-full bg-[#E8DED7]" />

          <div className="flex h-[44px] items-center gap-3 px-3">
            <img
              src="/images/Avatar.svg"
              alt="عکس پروفایل"
              className="h-9 w-9 rounded-full object-cover"
            />

            <div className="flex flex-col">
              <span className="text-[12px] font-bold text-[#1F1A17]">
                مریم رضایی
              </span>

              <span className="text-[11px] text-[#70655E]">@maryam.rz</span>
            </div>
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
