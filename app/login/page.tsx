"use client";

import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { NextGearLogo } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { btnPrimaryCls, inputCls } from "@/components/ui";
import { showToast } from "@/lib/toast";

const DEMO_ADMIN_EMAIL = process.env.NEXT_PUBLIC_DEMO_ADMIN_EMAIL || "";
const DEMO_ADMIN_PASSWORD = process.env.NEXT_PUBLIC_DEMO_ADMIN_PASSWORD || "";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        throw new Error(
          res.code && res.code !== "credentials"
            ? res.code
            : res.error === "CredentialsSignin"
              ? "Invalid credentials or unverified account"
              : res.error === "Configuration"
                ? "Authentication server is unavailable. Please ensure the backend is running."
                : res.error,
        );
      }

      showToast("Welcome back", "success");
      const rawCallback =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("callbackUrl")
          : null;
      const safeCallback =
        rawCallback && rawCallback.startsWith("/") && !rawCallback.startsWith("//")
          ? rawCallback
          : "/";
      router.push(safeCallback);
      router.refresh();
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Invalid credentials",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center text-center">
          <NextGearLogo className="h-11 mb-3" />
          <span className="text-xs font-semibold uppercase tracking-widest text-accent-text">
            Admin Console
          </span>
          <p className="mt-1.5 text-sm text-text-muted">
            Enter your administrator credentials to continue
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 shadow-lg">
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-text-muted">
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@nextgear.shop"
                className={inputCls}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-text-muted">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className={`${inputCls} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs font-medium text-text-subtle hover:text-text cursor-pointer"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`${btnPrimaryCls} w-full py-2.5`}
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          {DEMO_ADMIN_EMAIL && DEMO_ADMIN_PASSWORD && (
            <div className="mt-5 rounded-xl border border-brand/25 bg-accent-soft/45 p-3.5">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-accent-text">
                  Demo Admin (Read-Only)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(DEMO_ADMIN_EMAIL);
                    setPassword(DEMO_ADMIN_PASSWORD);
                    showToast("Demo credentials filled", "info");
                  }}
                  className="text-xs font-medium text-accent-text hover:underline cursor-pointer"
                >
                  Fill credentials
                </button>
              </div>
              <p className="mb-2 text-[11px] text-text-muted">
                Explore all dashboards &amp; data safely — mutations are disabled.
              </p>
              <div className="space-y-0.5 font-mono text-[11px] text-text-muted">
                <div>{DEMO_ADMIN_EMAIL}</div>
                <div>{DEMO_ADMIN_PASSWORD}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
