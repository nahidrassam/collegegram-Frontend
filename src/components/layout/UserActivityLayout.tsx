import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Outlet } from "react-router";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import BottomNavigation from "@/components/layout/mobile/BottomNavigation";
import { Navbar } from "../shared/Navbar";
// import { cn } from "@/lib/utils";

// interface ProfileLayoutProps {
//   className?: string;
// }

export function UserActivityLayout() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="relative flex min-h-dvh w-full flex-col bg-white pb-20">
        <Navbar />
        <main className="flex flex-1 flex-col">
          <Outlet />
        </main>
        <BottomNavigation />
      </div>
    );
  }

  return (
    <SidebarProvider className="h-svh justify-center gap-10 bg-white">
      <AppSidebar />
      <main className="flex flex-col py-5 min-w-0 max-w-[698px] flex-1">
        <Outlet />
      </main>
    </SidebarProvider>
  );
}
