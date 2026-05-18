import { Suspense } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";
import { GuestOnly } from "@/components/auth/GuestOnly";

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <GuestOnly>
      <AuthLayout
        title="Create your account"
        subtitle="Start managing products, orders, and analytics"
      >
        <Suspense
          fallback={
            <p className="text-center text-sm text-slate-500">Loading...</p>
          }
        >
          <SignupForm />
        </Suspense>
      </AuthLayout>
      </GuestOnly>
    </Suspense>
  );
}
