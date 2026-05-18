"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AuthCard } from "@/components/auth/AuthCard";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

function validateEmail(email: string): string | undefined {
  if (!email.trim()) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Enter a valid email";
  return undefined;
}

export function LoginForm() {
  const { login, sendPasswordReset } = useAuth();
  const searchParams = useSearchParams();
  const redirectRaw = searchParams.get("redirect") ?? "/";
  const redirectTo = redirectRaw.startsWith("/")
    ? decodeURIComponent(redirectRaw)
    : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showForgot, setShowForgot] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    const emailError = validateEmail(email);
    if (emailError) nextErrors.email = emailError;
    if (!password) nextErrors.password = "Password is required";
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setIsLoading(true);
    try {
      const path = redirectTo.startsWith("/") ? redirectTo : "/";
      await login(email, password, rememberMe, path);
    } catch {
      setErrors({ form: "Login failed. Check your credentials." });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleForgotPassword(e: FormEvent) {
    e.preventDefault();
    const emailError = validateEmail(email);
    if (emailError) {
      setErrors({ email: emailError });
      return;
    }
    setIsLoading(true);
    try {
      await sendPasswordReset(email);
      setShowForgot(false);
    } catch {
      /* toast handled in context */
    } finally {
      setIsLoading(false);
    }
  }

  if (showForgot) {
    return (
      <AuthCard>
        <form onSubmit={handleForgotPassword} className="space-y-5">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Enter your email and we&apos;ll send a password reset link.
          </p>
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errors.email}
            placeholder="you@company.com"
          />
          <Button type="submit" className="w-full" isLoading={isLoading}>
            Send reset link
          </Button>
          <button
            type="button"
            onClick={() => setShowForgot(false)}
            className="w-full text-center text-sm text-brand-600 hover:text-brand-700"
          >
            Back to login
          </button>
        </form>
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <form onSubmit={handleSubmit} className="space-y-5">
        {errors.form && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {errors.form}
          </p>
        )}
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="you@company.com"
        />
        <PasswordInput
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          placeholder="••••••••"
        />
        <div className="flex items-center justify-between">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            Remember me
          </label>
          <button
            type="button"
            onClick={() => setShowForgot(true)}
            className="text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            Forgot password?
          </button>
        </div>
        <Button type="submit" className="w-full" isLoading={isLoading}>
          Sign in
        </Button>
        <p className="text-center text-sm text-slate-600 dark:text-slate-400">
          Don&apos;t have an account?{" "}
          <Link
            href={`/signup${redirectTo !== "/" ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
            className="font-medium text-brand-600 hover:text-brand-700"
          >
            Create account
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
