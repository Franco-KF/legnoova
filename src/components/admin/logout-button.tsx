"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LogoutButton({ compact = false }: { compact?: boolean }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const signOut = async () => {
    setLoading(true);
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={signOut}
        disabled={loading}
        aria-label="Sign out"
        title="Sign out"
        className={cn(
          "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] text-muted-foreground transition-colors hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300 disabled:opacity-50"
        )}
      >
        {loading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : (
          <LogOut className="h-3.5 w-3.5" />
        )}
      </button>
    );
  }

  return (
    <Button variant="outline" onClick={signOut} disabled={loading}>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <LogOut className="h-4 w-4" />
      )}
      Sign out
    </Button>
  );
}
