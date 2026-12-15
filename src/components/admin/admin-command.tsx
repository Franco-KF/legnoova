"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  CornerDownLeft,
  Search,
} from "lucide-react";
import { ADMIN_NAV_ITEMS } from "./nav-config";

type CommandItem = {
  href: string;
  label: string;
  description: string;
  group: string;
  external?: boolean;
};

const COMMAND_ITEMS: CommandItem[] = [
  ...ADMIN_NAV_ITEMS.map((item) => ({
    href: item.href,
    label: item.label,
    description: item.description,
    group: item.group,
  })),
  {
    href: "/",
    label: "View public site",
    description: "Open the customer-facing website",
    group: "General",
    external: true,
  },
];

export function AdminCommand() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter((item) =>
      `${item.label} ${item.description} ${item.group}`
        .toLowerCase()
        .includes(needle)
    );
  }, [query]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (!open) {
          setQuery("");
          setActive(0);
        }
        setOpen((current) => !current);
      }
      if (event.key === "Escape") setOpen(false);
    }

    function onOpen() {
      setQuery("");
      setActive(0);
      setOpen(true);
    }

    window.addEventListener("keydown", onKey);
    window.addEventListener("admin:open-command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("admin:open-command", onOpen);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => inputRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  function go(item: CommandItem | undefined) {
    if (!item) return;
    setOpen(false);
    if (item.external) {
      window.location.assign(item.href);
      return;
    }
    router.push(item.href);
  }

  function onDialogKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((current) =>
        results.length === 0 ? 0 : (current + 1) % results.length
      );
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((current) =>
        results.length === 0
          ? 0
          : (current - 1 + results.length) % results.length
      );
    }
    if (event.key === "Enter") {
      event.preventDefault();
      go(results[active]);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-sm"
      onMouseDown={() => setOpen(false)}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Admin command menu"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onDialogKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0b1210]/95 shadow-2xl shadow-black/60 backdrop-blur-2xl"
      >
        <div className="flex items-center gap-3 border-b border-white/[0.08] px-4">
          <Search className="h-4 w-4 shrink-0 text-emerald-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
            }}
            placeholder="Jump to a page or action..."
            className="h-14 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/60"
          />
          <kbd className="rounded-md border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px] text-muted-foreground">
            esc
          </kbd>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-muted-foreground">
              No matching pages or actions.
            </p>
          ) : (
            results.map((item, index) => {
              const selected = index === active;
              return (
                <button
                  key={`${item.group}-${item.label}`}
                  type="button"
                  onMouseEnter={() => setActive(index)}
                  onClick={() => go(item)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? "bg-emerald-400/[0.1] text-emerald-100"
                      : "text-foreground hover:bg-white/[0.04]"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-[11px] font-semibold ${
                      selected
                        ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                        : "border-white/[0.08] bg-white/[0.03] text-muted-foreground"
                    }`}
                  >
                    {item.group.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">
                      {item.label}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {item.description}
                    </span>
                  </span>
                  {item.external ? (
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                  ) : selected ? (
                    <CornerDownLeft className="h-3.5 w-3.5 text-emerald-300" />
                  ) : null}
                </button>
              );
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-4 py-2.5 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <ArrowUp className="h-3 w-3" />
              <ArrowDown className="h-3 w-3" />
              navigate
            </span>
            <span className="flex items-center gap-1">
              <CornerDownLeft className="h-3 w-3" />
              open
            </span>
          </span>
          <span>Legnoova admin</span>
        </div>
      </div>
    </div>
  );
}
