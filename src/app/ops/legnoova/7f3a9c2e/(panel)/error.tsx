"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { adminPath } from "@/lib/admin/paths";

export default function AdminError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error("Admin panel error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-red-500/[0.05] p-6 text-center">
        <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-red-400/25 bg-red-400/10 text-red-300">
          <AlertTriangle className="h-5 w-5" />
        </span>
        <h2 className="mt-4 font-heading text-lg font-semibold">
          Something went wrong
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          This section could not be loaded. Try again or head back to the
          overview.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-[10px] text-muted-foreground/60">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-5 flex justify-center gap-2">
          <button
            type="button"
            onClick={retry}
            className="inline-flex h-9 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-xs font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Try again
          </button>
          <Link
            href={adminPath()}
            className="inline-flex h-9 items-center rounded-xl border border-white/[0.12] px-4 text-xs text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
          >
            Open overview
          </Link>
        </div>
      </div>
    </div>
  );
}
