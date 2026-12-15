"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  ADMIN_NAV_GROUPS,
  ADMIN_NAV_ITEMS,
  isAdminNavItemActive,
} from "./nav-config";

export function AdminNav({ horizontal = false }: { horizontal?: boolean }) {
  const pathname = usePathname();

  if (horizontal) {
    return (
      <nav className="flex items-center gap-1 overflow-x-auto">
        {ADMIN_NAV_ITEMS.map((item) => {
          const active = isAdminNavItemActive(item, pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors",
                active
                  ? "border-emerald-400/25 bg-emerald-400/[0.12] text-emerald-200"
                  : "border-transparent text-muted-foreground hover:bg-white/[0.05] hover:text-foreground"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <nav className="space-y-6">
      {ADMIN_NAV_GROUPS.map((group) => {
        const items = ADMIN_NAV_ITEMS.filter((item) => item.group === group);
        if (items.length === 0) return null;

        return (
          <div key={group}>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-muted-foreground/50">
              {group}
            </p>
            <div className="space-y-1">
              {items.map((item) => {
                const active = isAdminNavItemActive(item, pathname);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all",
                      active
                        ? "bg-gradient-to-r from-emerald-400/[0.14] via-emerald-400/[0.05] to-transparent text-emerald-100"
                        : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-r-full bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.7)]" />
                    )}
                    <span
                      className={cn(
                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                        active
                          ? "border-emerald-400/25 bg-emerald-400/10 text-emerald-300"
                          : "border-white/[0.06] bg-white/[0.02] text-muted-foreground group-hover:border-white/[0.12] group-hover:text-foreground"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-5">
                        {item.label}
                      </span>
                      <span className="block truncate text-[11px] leading-4 text-muted-foreground/70">
                        {item.description}
                      </span>
                    </span>
                    {active && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </nav>
  );
}
