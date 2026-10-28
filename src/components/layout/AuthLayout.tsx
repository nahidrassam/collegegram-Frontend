import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { AuthShowcase } from "@/components/shared/AuthShowcase";
import { Outlet } from "react-router";

interface AuthLayoutProps {
  children?: ReactNode;
  className?: string;
}

export function AuthLayout({ children, className }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div
        className={cn(
          "flex min-h-182.5 w-full max-w-290 gap-4 overflow-hidden rounded-3xl border border-border bg-card p-4",
          className,
        )}
      >
        <Outlet />
        <AuthShowcase />
      </div>
    </div>
  );
}
