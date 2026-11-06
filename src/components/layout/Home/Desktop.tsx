import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "../../shared/app-sidebar";
import { Link, useNavigate } from "react-router";
import { userProfileInfo } from "@/api/auth";
import { useIsMobile } from "@/hooks/use-mobile";
import BottomNavigation from "@/components/layout/mobile/BottomNavigation";

export default function Desktop({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  if (isMobile) {
    return <BottomNavigation></BottomNavigation>;
  }
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="flex-1" />
    </SidebarProvider>
  );
}
