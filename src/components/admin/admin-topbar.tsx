"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronsRight, Search } from "lucide-react";
import { adminPath } from "@/lib/admin/paths";
import { ADMIN_NAV_ITEMS, isAdminNavItemActive } from "./nav-config";

export function AdminTopbar() {
  const pathname = usePathname();
  const usersPath = adminPath("/users");
  const item = ADMIN_NAV_ITEMS.find((entry) =>
    isAdminNavItemActive(entry, pathname)
  );
  const subpage =
    pathname.startsWith(`${usersPath}/`) && pathname !== usersPath
      ? "Profile"
      : null;

  function openCommand() {
    window.dispatchEvent(new Event("admin:open-command"));
  }

  return (
    <header className="sticky top-0 z-30 -mx-4 mb-6 border-b border-white/[0.06] bg-background/75 px-4 py-3 backdrop-blur-xl lg:-mx-6 lg:px-6">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">Admin</span>
          <ChevronsRight className="hidden h-3.5 w-3.5 text-muted-foreground/50 sm:inline" />
          <span className="truncate font-medium">
            {item?.label ?? "Overview"}
          </span>
          {subpage && (
            <>
              <ChevronsRight className="h-3.5 w-3.5 text-muted-foreground/50" />
              <span className="truncate text-muted-foreground">{subpage}</span>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={openCommand}
            className="hidden h-9 items-center gap-2 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 text-xs text-muted-foreground transition-colors hover:border-white/[0.18] hover:bg-white/[0.06] hover:text-foreground sm:flex"
          >
            <Search className="h-3.5 w-3.5" />
            Quick jump
            <kbd className="rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px]">
              ⌘K
            </kbd>
          </button>
          <button
            type="button"
            onClick={openCommand}
            aria-label="Open command menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-muted-foreground transition-colors hover:text-foreground sm:hidden"
          >
            <Search className="h-4 w-4" />
          </button>
          <Link
            href="/"
            className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.1] bg-white/[0.03] px-3 text-xs font-medium text-muted-foreground transition-colors hover:border-white/[0.18] hover:text-foreground"
          >
            Site
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
