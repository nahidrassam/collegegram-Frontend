import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "../../shared/app-sidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import BottomNavigation from "@/components/layout/mobile/BottomNavigation";

export default function Desktop({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();
  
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
