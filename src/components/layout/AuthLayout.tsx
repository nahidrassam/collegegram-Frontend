import { cn } from "@/lib/utils";
import { AuthShowcase } from "@/components/shared/AuthShowcase";
import { Outlet } from "react-router";

interface AuthLayoutProps {
  className?: string;
}

export function AuthLayout({ className }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-4">
      <div
        className={cn(
          "flex w-full max-w-290 gap-4 overflow-hidden rounded-3xl border border-border bg-card p-4 lg:min-h-182.5",
          className,
        )}
      >
        <Outlet />
        <AuthShowcase />
      </div>
    </div>
  );
}
