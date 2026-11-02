import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
} from "@/components/ui/sidebar";
import MenuItem from "../ui/MenuItem";
import { useState } from "react";

export function AppSidebar() {
  const [selectedItem, setSelectedItem] = useState("Home");

  return (
    <div className="mt-4 mr-4 flex h-[min(730px,calc(100vh-32px))] w-[244px] shrink-0 flex-col gap-1 overflow-hidden rounded-[32px] border p-3 bg-[#FFFFFF94]">
      {" "}
      <Sidebar collapsible="none" className="h-full w-full bg-transparent">
        <SidebarHeader className="w-[218px] h-[52px] px-4 py-3 gap-[10px] opacity-100">
          <MenuItem
            title="کالج‌گرام"
            icon="/icons/Logo.svg"
            iconSize={36}
            fontSize={21}
            fontWeight={800}
            color="#1F1A17"
            isSelected={false}
            onClick={() => {}}
          />
        </SidebarHeader>

        <div className="h-px w-full shrink-0" />

        <div className="h-4 shrink-0" />

        <SidebarContent className="flex-1 min-h-0 overflow-hidden">
          <SidebarGroup className="w-full p-0">
            <MenuItem
              title="خانه"
              icon="/icons/Home.svg"
              isSelected={selectedItem === "Home"}
              onClick={() => setSelectedItem("Home")}
            />
            <MenuItem
              title="جست‌وجو"
              icon="/icons/Search.svg"
              isSelected={selectedItem === "Search"}
              onClick={() => setSelectedItem("Search")}
            />
            <MenuItem
              title="کاوش"
              icon="/icons/Explore.svg"
              isSelected={selectedItem === "Explore"}
              onClick={() => setSelectedItem("Explore")}
            />
            <MenuItem
              title="پیام‌ها"
              icon="/icons/Message.svg"
              isSelected={selectedItem === "Message"}
              onClick={() => setSelectedItem("Message")}
            />
            <MenuItem
              title="اعلان‌ها"
              icon="/icons/Notifications.svg"
              isSelected={selectedItem === "Notifications"}
              onClick={() => setSelectedItem("Notifications")}
            />
            <MenuItem
              title="پروفایل"
              icon="/icons/Profile.svg"
              isSelected={selectedItem === "Profile"}
              onClick={() => setSelectedItem("Profile")}
            />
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
