import type { ReactNode } from "react";
import Link from "next/link";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

export function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 p-12 text-white lg:flex">
        <div>
          <Link href="/" className="text-2xl font-bold tracking-tight">
            EcomData
          </Link>
          <p className="mt-2 text-sm text-slate-300">
            Ecommerce Data Engineering Platform
          </p>
        </div>
        <div>
          <h2 className="text-3xl font-bold leading-tight">
            Manage products, orders & analytics in one place
          </h2>
          <p className="mt-4 max-w-md text-slate-300">
            Secure Firebase authentication with real-time Firestore data for
            your warehouse dashboard.
          </p>
        </div>
        <p className="text-xs text-slate-500">
          Next.js 15 · Firebase · Tailwind CSS
        </p>
      </div>

      <div className="flex w-full flex-col justify-center bg-slate-50 px-4 py-12 dark:bg-slate-950 lg:w-1/2">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="text-xl font-bold text-brand-600">
              EcomData
            </Link>
          </div>
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {title}
            </h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              {subtitle}
            </p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
