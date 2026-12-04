import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/shared/app-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import BottomNavigation from "@/components/layout/mobile/BottomNavigation";
import { Navbar } from "../shared/Navbar";
import NewPostManager from "@/components/posts/NewPostManager";
import { Outlet, useLocation } from "react-router";

export function UserActivityLayout() {
  const isMobile = useIsMobile();
  const { pathname } = useLocation();
  const isConversationsPage = pathname === "/conversations";

  return (
    <NewPostManager>
      {(openModal, postsVersion) => {
        if (isMobile) {
          return (
            <div className="relative flex min-h-dvh w-full flex-col bg-white pb-20">
              {!isConversationsPage && <Navbar />}
              <main className="flex flex-1 flex-col bg-white">
                <Outlet context={{ openModal, postsVersion }} />
              </main>
              <BottomNavigation onCreatePost={openModal} />
            </div>
          );
        }

        return (
          <SidebarProvider className="h-svh min-h-0 w-full justify-center gap-10 overflow-hidden bg-white">
            <AppSidebar onCreatePost={openModal} />
            <main
              className={`explore-scroll-container flex h-svh min-h-0 min-w-0 flex-1 flex-col overflow-y-auto scrollbar-hide bg-white py-5 ${
                isConversationsPage ? "w-full max-w-none" : "max-w-[698px]"
              }`}
            >
              <Outlet context={{ openModal, postsVersion }} />
            </main>
          </SidebarProvider>
        );
      }}
    </NewPostManager>
  );
}
