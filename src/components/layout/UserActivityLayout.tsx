import { SidebarProvider } from "@/components/ui/sidebar";
import { Outlet } from "react-router";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import BottomNavigation from "@/components/layout/mobile/BottomNavigation";
import { Navbar } from "../shared/Navbar";
import NewPostManager from "@/components/posts/NewPostManager";

export function UserActivityLayout() {
  const isMobile = useIsMobile();

  return (
    <NewPostManager>
      {(openModal, postsVersion) => {
        if (isMobile) {
          return (
            <div className="relative flex min-h-dvh w-full flex-col bg-white pb-20">
              <Navbar />
              <main className="flex flex-1 flex-col">
                <Outlet context={{ openModal, postsVersion }} />
              </main>
              <BottomNavigation onCreatePost={openModal} />
            </div>
          );
        }

        return (
          <SidebarProvider className="h-svh justify-center gap-10 bg-white">
            <AppSidebar onCreatePost={openModal} />
            <main className="flex flex-col py-5 min-w-0 max-w-[698px] flex-1 min-h-0">
              <Outlet context={{ openModal, postsVersion }} />
            </main>
          </SidebarProvider>
        );
      }}
    </NewPostManager>
  );
}
