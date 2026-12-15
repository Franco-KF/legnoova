"use client";

import { Search } from "lucide-react";

export function CommandLauncher({
  variant,
}: {
  variant: "sidebar" | "icon";
}) {
  function open() {
    window.dispatchEvent(new Event("admin:open-command"));
  }

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={open}
        aria-label="Open command menu"
        className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-muted-foreground transition-colors hover:text-foreground"
      >
        <Search className="h-4 w-4" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={open}
      className="flex w-full items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-3 py-2.5 text-left text-xs text-muted-foreground transition-colors hover:border-white/[0.14] hover:bg-white/[0.05] hover:text-foreground"
    >
      <Search className="h-3.5 w-3.5" />
      <span className="flex-1">Quick jump</span>
      <kbd className="rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px]">
        ⌘K
      </kbd>
    </button>
  );
}
