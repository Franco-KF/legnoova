import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { adminEmail, isAdmin } from "@/lib/admin/auth";
import { ADMIN_LOGIN_PATH, adminPath } from "@/lib/admin/paths";
import { AdminNav } from "@/components/admin/admin-nav";
import { AdminCommand } from "@/components/admin/admin-command";
import { AdminTopbar } from "@/components/admin/admin-topbar";
import { CommandLauncher } from "@/components/admin/command-launcher";
import { LogoutButton } from "@/components/admin/logout-button";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) {
    redirect(ADMIN_LOGIN_PATH);
  }

  const email = adminEmail();
  const initial = email.trim().charAt(0).toUpperCase() || "A";

  return (
    <div className="relative mx-auto flex w-full max-w-[1500px] gap-6 px-4 py-4 lg:px-6 lg:py-6">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(circle_at_20%_0%,rgba(52,211,153,0.07),transparent_35%),radial-gradient(circle_at_85%_10%,rgba(34,211,238,0.05),transparent_30%)]"
      />

      <aside className="hidden w-[270px] shrink-0 lg:block">
        <div className="sticky top-6 flex h-[calc(100vh-3rem)] flex-col overflow-hidden rounded-[26px] border border-white/[0.07] bg-[#0a100e]/85 p-4 shadow-2xl shadow-black/30 backdrop-blur-2xl">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-emerald-400/[0.06] to-transparent"
          />

          <Link
            href={adminPath()}
            className="relative flex items-center gap-3 rounded-2xl px-2 pb-5 pt-1"
          >
            <span className="flex h-11 w-11 items-end justify-center gap-[3px] rounded-2xl border border-emerald-400/25 bg-emerald-400/[0.08] px-2.5 pb-2.5 pt-2 shadow-[0_0_30px_-12px_rgba(52,211,153,0.6)]">
              <span className="h-2 w-1 rounded-full bg-emerald-400/60" />
              <span className="h-3.5 w-1 rounded-full bg-teal-300/80" />
              <span className="h-5 w-1 rounded-full bg-cyan-300" />
            </span>
            <span className="min-w-0">
              <span className="flex items-center gap-2">
                <span className="block font-heading text-sm font-bold tracking-tight">
                  Legnoova
                </span>
                <span className="rounded-full border border-white/[0.1] bg-white/[0.04] px-1.5 py-px text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
                  Admin
                </span>
              </span>
              <span className="mt-0.5 block text-[10px] uppercase tracking-[0.22em] text-muted-foreground/60">
                Control center
              </span>
            </span>
          </Link>

          <div className="relative min-h-0 flex-1 overflow-y-auto pb-4 [scrollbar-width:thin]">
            <AdminNav />
          </div>

          <div className="relative space-y-3 border-t border-white/[0.06] pt-4">
            <CommandLauncher variant="sidebar" />

            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-400/20 bg-gradient-to-br from-emerald-400/25 to-teal-500/10 text-xs font-semibold text-emerald-200">
                {initial}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-medium">Administrator</span>
                <span className="block truncate text-[10px] text-muted-foreground">
                  {email}
                </span>
              </span>
              <LogoutButton compact />
            </div>

            <Link
              href="/"
              className="flex items-center justify-between px-1 text-[11px] text-muted-foreground transition-colors hover:text-foreground"
            >
              View public site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="mb-3 lg:hidden">
          <div className="mb-3 flex items-center justify-between gap-3">
            <Link href={adminPath()} className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-end justify-center gap-[2px] rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-2 pb-2 pt-1.5">
                <span className="h-1.5 w-[3px] rounded-full bg-emerald-400/60" />
                <span className="h-2.5 w-[3px] rounded-full bg-teal-300/80" />
                <span className="h-3.5 w-[3px] rounded-full bg-cyan-300" />
              </span>
              <span>
                <span className="block font-heading text-sm font-bold">
                  Legnoova
                </span>
                <span className="block text-[9px] uppercase tracking-[0.2em] text-muted-foreground/60">
                  Admin console
                </span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <CommandLauncher variant="icon" />
              <LogoutButton compact />
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] p-1.5">
            <AdminNav horizontal />
          </div>
        </div>

        <AdminTopbar />
        {children}
      </div>

      <AdminCommand />
    </div>
  );
}
