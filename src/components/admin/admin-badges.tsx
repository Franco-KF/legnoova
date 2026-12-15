import { cn } from "@/lib/utils";

const AVATAR_TONES = [
  "border-emerald-400/20 bg-gradient-to-br from-emerald-400/25 to-teal-500/10 text-emerald-200",
  "border-cyan-400/20 bg-gradient-to-br from-cyan-400/25 to-sky-500/10 text-cyan-200",
  "border-amber-400/20 bg-gradient-to-br from-amber-400/25 to-orange-500/10 text-amber-200",
  "border-violet-400/20 bg-gradient-to-br from-violet-400/25 to-fuchsia-500/10 text-violet-200",
  "border-rose-400/20 bg-gradient-to-br from-rose-400/25 to-pink-500/10 text-rose-200",
];

function avatarTone(seed: string): string {
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) % 997;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function Avatar({
  name,
  email,
  size = "md",
  className,
}: {
  name: string;
  email?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center border font-semibold",
        size === "sm" && "h-8 w-8 rounded-xl text-[11px]",
        size === "md" && "h-9 w-9 rounded-xl text-xs",
        size === "lg" && "h-14 w-14 rounded-2xl text-lg",
        avatarTone(email ?? name),
        className
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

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
