import { cn } from "@/lib/utils";

export const PLAN_LABELS: Record<string, string> = {
  analyze: "Forex Essentials",
  broker: "MT5 Automation",
};

export function planLabel(plan: string | null): string {
  if (!plan) return "Free";
  return PLAN_LABELS[plan] ?? plan;
}

export function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function PlanBadge({
  plan,
  className,
}: {
  plan: string | null;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium",
        plan
          ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
          : "border-white/[0.12] bg-white/[0.03] text-muted-foreground",
        className
      )}
    >
      {planLabel(plan)}
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: string | null;
  className?: string;
}) {
  if (!status) return null;
  const tone =
    status === "active"
      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
      : status === "trialing"
        ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
        : status === "past_due"
          ? "border-red-500/30 bg-red-500/10 text-red-300"
          : "border-white/[0.12] bg-white/[0.03] text-muted-foreground";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium capitalize",
        tone,
        className
      )}
    >
      {status.replace("_", " ")}
    </span>
  );
}
