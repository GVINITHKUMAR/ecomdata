"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { Button } from "@/components/ui/Button";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/products", label: "Products" },
  { href: "/orders", label: "Orders" },
  { href: "/analytics", label: "Analytics" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const displayName =
    user?.profile?.name ?? user?.firebaseUser.displayName ?? "User";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="text-lg font-bold text-brand-600">
          EcomData
        </Link>
        {user && (
          <div className="flex items-center gap-2">
            <UserAvatar name={displayName} size="sm" />
            <span className="max-w-[120px] truncate text-sm font-medium text-slate-800 dark:text-slate-200">
              {displayName}
            </span>
            <Button variant="ghost" size="sm" onClick={() => logout()}>
              Out
            </Button>
          </div>
        )}
      </div>
      <nav className="flex gap-1 overflow-x-auto px-4 pb-3">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-medium ${
                isActive
                  ? "bg-brand-600 text-white"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
