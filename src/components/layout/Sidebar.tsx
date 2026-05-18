"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { Button } from "@/components/ui/Button";

const navItems = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/products", label: "Products", icon: "📦" },
  { href: "/products/new", label: "Add Product", icon: "➕" },
  { href: "/orders", label: "Orders", icon: "🛒" },
  { href: "/orders/new", label: "Create Order", icon: "📝" },
  { href: "/analytics", label: "Analytics", icon: "📈" },
  { href: "/firebase-test", label: "Firebase Setup", icon: "🔥" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const displayName =
    user?.profile?.name ?? user?.firebaseUser.displayName ?? "User";
  const email = user?.profile?.email ?? user?.firebaseUser.email ?? "";

  return (
    <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 flex-col border-r border-slate-200 bg-slate-900 text-white lg:flex">
      <div className="border-b border-slate-700 px-6 py-5">
        <h1 className="text-xl font-bold tracking-tight">EcomData</h1>
        <p className="mt-1 text-xs text-slate-400">Data Engineering Platform</p>
      </div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-brand-600 text-white"
                  : "text-slate-300 hover:bg-slate-800 hover:text-white"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-slate-700 p-4">
        {user && (
          <div className="mb-3 flex items-center gap-3 rounded-lg bg-slate-800/80 p-3">
            <UserAvatar name={displayName} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{displayName}</p>
              <p className="truncate text-xs text-slate-400">{email}</p>
            </div>
          </div>
        )}
        <Button
          variant="secondary"
          size="sm"
          className="w-full border-slate-600 bg-slate-800 text-white hover:bg-slate-700"
          onClick={() => logout()}
        >
          Sign out
        </Button>
      </div>
    </aside>
  );
}
