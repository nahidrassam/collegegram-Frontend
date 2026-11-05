import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Outlet } from "react-router";
import { AppSidebar } from "@/components/shared/app-sidebar";
// import { cn } from "@/lib/utils";

// interface ProfileLayoutProps {
//   className?: string;
// }

export function UserActivityLayout() {
  return (
    <div className="flex flex-row justify-baseline space-x-30 min-h-screen w-full bg-white">
      <SidebarProvider className="w-[20%] px-10 my-10">
        <AppSidebar />
        <main className="flex-1" />
      </SidebarProvider>
      <div className="my-5">
        <Outlet />
      </div>
    </div>
  );
}
