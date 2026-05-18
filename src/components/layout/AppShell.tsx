"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { AuthGuard } from "@/components/auth/AuthGuard";
import { Sidebar } from "@/components/layout/Sidebar";
import { Navbar } from "@/components/layout/Navbar";

const AUTH_PATHS = ["/login", "/signup"];

function isAuthPath(pathname: string): boolean {
  return AUTH_PATHS.includes(pathname);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  if (isAuthPath(pathname)) {
    return <>{children}</>;
  }

  return (
    <AuthGuard>
      <Sidebar />
      <Navbar />
      <main className="min-h-screen lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </div>
      </main>
    </AuthGuard>
  );
}
