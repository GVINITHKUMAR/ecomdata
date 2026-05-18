import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import { GuestOnly } from "@/components/auth/GuestOnly";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <GuestOnly>
      <AuthLayout
        title="Welcome back"
        subtitle="Sign in to access your ecommerce dashboard"
      >
        <Suspense
          fallback={
            <p className="text-center text-sm text-slate-500">Loading...</p>
          }
        >
          <LoginForm />
        </Suspense>
      </AuthLayout>
      </GuestOnly>
    </Suspense>
  );
}
