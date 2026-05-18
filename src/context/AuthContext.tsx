"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  loginWithEmail,
  logoutUser,
  resetPassword,
  signupWithEmail,
  subscribeToAuthState,
  getAuthErrorMessage,
} from "@/firebase/auth";
import { setAuthCookie, clearAuthCookie } from "@/lib/auth-cookie";
import { createUserProfile, getUserProfile } from "@/lib/firestore/users";
import type { AuthUser } from "@/types/auth";

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (
    email: string,
    password: string,
    rememberMe: boolean,
    redirectTo?: string
  ) => Promise<void>;
  signup: (
    name: string,
    email: string,
    password: string,
    redirectTo?: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [rememberMe, setRememberMe] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState(async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const profile = await getUserProfile(firebaseUser.uid);
          setUser({ firebaseUser, profile });
          setAuthCookie(rememberMe);
        } catch {
          setUser({
            firebaseUser,
            profile: {
              uid: firebaseUser.uid,
              name: firebaseUser.displayName ?? "User",
              email: firebaseUser.email ?? "",
            },
          });
          setAuthCookie(rememberMe);
        }
      } else {
        setUser(null);
        clearAuthCookie();
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [rememberMe]);

  const login = useCallback(
    async (
      email: string,
      password: string,
      remember: boolean,
      redirectTo = "/"
    ) => {
      setRememberMe(remember);
      try {
        const firebaseUser = await loginWithEmail(email, password, remember);
        setAuthCookie(remember);
        const profile = await getUserProfile(firebaseUser.uid);
        setUser({ firebaseUser, profile });
        toast.success("Welcome back!");
        router.push(redirectTo.startsWith("/") ? redirectTo : "/");
        router.refresh();
      } catch (error) {
        toast.error(getAuthErrorMessage(error));
        throw error;
      }
    },
    [router]
  );

  const signup = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      redirectTo = "/"
    ) => {
      try {
        const firebaseUser = await signupWithEmail(name, email, password);
        const profile = await createUserProfile(firebaseUser, name);
        setAuthCookie(true);
        setRememberMe(true);
        setUser({ firebaseUser, profile });
        toast.success("Account created successfully!");
        router.push(redirectTo.startsWith("/") ? redirectTo : "/");
        router.refresh();
      } catch (error) {
        toast.error(getAuthErrorMessage(error));
        throw error;
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
      clearAuthCookie();
      setUser(null);
      toast.success("Signed out");
      router.push("/login");
      router.refresh();
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
    }
  }, [router]);

  const sendPasswordReset = useCallback(async (email: string) => {
    try {
      await resetPassword(email);
      toast.success("Password reset email sent. Check your inbox.");
    } catch (error) {
      toast.error(getAuthErrorMessage(error));
      throw error;
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      signup,
      logout,
      sendPasswordReset,
    }),
    [user, loading, login, signup, logout, sendPasswordReset]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
