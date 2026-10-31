import BottomNavigation from "./BottomNavigation";

interface MobileLayoutProps {
  children: React.ReactNode;
}

function MobileLayout({ children }: MobileLayoutProps) {
  return (
    <div className="relative mx-auto min-h-dvh w-full max-w-[360px] overflow-hidden bg-[#F8F5EF]">
      <main>{children}</main>
      <BottomNavigation />
    </div>
  );
}

export default MobileLayout;
