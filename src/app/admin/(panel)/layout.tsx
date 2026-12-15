import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { adminEmail, isAdmin } from "@/lib/admin/auth";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/admin/logout-button";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }

  const email = adminEmail();

  return (
    <div className="mx-auto flex w-full max-w-[1440px] gap-6 px-4 py-4 lg:px-6 lg:py-6">
      <aside className="hidden w-60 shrink-0 lg:block">
        <div className="sticky top-6 flex h-[calc(100vh-3rem)] flex-col rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4">
          <Link href="/admin" className="flex items-center gap-3 px-2 pb-5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
            </span>
            <span>
              <span className="block font-heading text-sm font-bold">
                Legnoova
              </span>
              <span className="block text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                Admin console
              </span>
            </span>
          </Link>

          <AdminNav />

          <div className="mt-auto space-y-3 border-t border-white/[0.06] pt-4">
            <p className="truncate px-1 text-xs text-muted-foreground">
              {email}
            </p>
            <Link
              href="/"
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
            >
              Back to site
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <div className="[&>button]:w-full">
              <LogoutButton />
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <div className="mb-4 lg:hidden">
          <div className="mb-3 flex items-center justify-between gap-3">
            <Link href="/admin" className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10">
                <ShieldCheck className="h-4 w-4 text-emerald-400" />
              </span>
              <span className="font-heading text-sm font-bold">Admin</span>
            </Link>
            <LogoutButton />
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-1.5">
            <AdminNav horizontal />
          </div>
        </div>

        {children}
      </div>
    </div>
  );
}
