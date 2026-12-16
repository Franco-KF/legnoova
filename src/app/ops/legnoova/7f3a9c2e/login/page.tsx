"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { ADMIN_BASE_PATH } from "@/lib/admin/paths";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Invalid email or password");
        setLoading(false);
        return;
      }

      router.push(ADMIN_BASE_PATH);
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 grid-bg-pattern opacity-60 [mask-image:radial-gradient(ellipse_60%_55%_at_50%_40%,#000,transparent)]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/3 h-[420px] w-[680px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500/[0.08] blur-3xl"
      />

      <div className="relative w-full max-w-[430px]">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to site
        </Link>

        <div className="mb-7 flex items-center gap-3">
          <span className="flex h-12 w-12 items-end justify-center gap-[3px] rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.08] px-3 pb-3 pt-2 shadow-[0_0_36px_-14px_rgba(52,211,153,0.7)]">
            <span className="h-2 w-1 rounded-full bg-emerald-400/60" />
            <span className="h-3.5 w-1 rounded-full bg-teal-300/80" />
            <span className="h-5 w-1 rounded-full bg-cyan-300" />
          </span>
          <div>
            <p className="font-heading text-base font-bold tracking-tight">
              Legnoova
            </p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-muted-foreground/60">
              Admin control center
            </p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[24px] border border-white/[0.09] bg-white/[0.025] p-7 shadow-2xl shadow-black/40 backdrop-blur-2xl">
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent"
          />

          <div className="mb-6">
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-emerald-300/90">
              <ShieldCheck className="h-3 w-3" />
              Restricted access
            </div>
            <h1 className="font-heading text-xl font-bold">Sign in</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage customers, billing and email campaigns.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex h-11 w-full rounded-xl border border-white/[0.14] bg-white/[0.035] px-4 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none transition-all focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                placeholder="admin@legnoova.com"
                required
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="flex h-11 w-full rounded-xl border border-white/[0.14] bg-white/[0.035] px-4 pr-11 text-sm text-foreground placeholder:text-muted-foreground/50 outline-none transition-all focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-white/[0.05] hover:text-foreground"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-all hover:bg-emerald-400 active:scale-[0.99] disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing in..." : "Sign in to admin"}
            </button>
          </form>

          <p className="mt-5 border-t border-white/[0.06] pt-4 text-center text-[11px] text-muted-foreground">
            Sessions are protected with a signed, HTTP-only cookie.
          </p>
        </div>
      </div>
    </div>
  );
}
