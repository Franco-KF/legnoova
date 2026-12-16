import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  Mail,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { getAdminOverview } from "@/lib/admin/data";
import { adminPath } from "@/lib/admin/paths";
import {
  Avatar,
  formatDate,
  PlanBadge,
  StatusBadge,
} from "@/components/admin/admin-badges";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const TONES = {
  emerald:
    "border-emerald-400/25 bg-emerald-400/10 text-emerald-300 shadow-[0_0_24px_-12px_rgba(52,211,153,0.7)]",
  cyan: "border-cyan-400/25 bg-cyan-400/10 text-cyan-300 shadow-[0_0_24px_-12px_rgba(34,211,238,0.7)]",
  amber:
    "border-amber-400/25 bg-amber-400/10 text-amber-300 shadow-[0_0_24px_-12px_rgba(251,191,36,0.7)]",
  red: "border-red-400/25 bg-red-400/10 text-red-300 shadow-[0_0_24px_-12px_rgba(248,113,113,0.7)]",
  neutral:
    "border-white/[0.1] bg-white/[0.04] text-muted-foreground shadow-none",
};

type Tone = keyof typeof TONES;

export default async function AdminOverviewPage() {
  let overview: Awaited<ReturnType<typeof getAdminOverview>> | null = null;
  let error: string | null = null;

  try {
    overview = await getAdminOverview();
  } catch (err) {
    console.error("Admin overview load error:", err);
    error = "Could not load the dashboard data.";
  }

  if (!overview) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
        {error}
      </div>
    );
  }

  const peak = Math.max(1, ...overview.signups.map((day) => day.count));
  const denominator = Math.max(1, overview.totalUsers);
  const signupTotal = overview.signups.reduce((sum, day) => sum + day.count, 0);
  const signupAverage = signupTotal / overview.signups.length;
  const attentionCount = overview.pastDueUsers + overview.trialsEndingSoon;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400/80">
              Command center
            </p>
            <span className="flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/[0.06] px-2 py-0.5 text-[10px] text-emerald-300/80">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              Live data
            </span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-bold">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Revenue, subscriptions and customer activity at a glance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={adminPath("/users")}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-4 text-sm font-medium transition-colors hover:bg-white/[0.06]"
          >
            <Users className="h-4 w-4" />
            Manage users
          </Link>
          <Link
            href={adminPath("/emails")}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
          >
            <Mail className="h-4 w-4" />
            Send an email
          </Link>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={Users}
          label="Total users"
          value={overview.totalUsers.toLocaleString()}
          hint={`+${overview.newUsers30d} in the last 30 days`}
          tone="emerald"
        />
        <StatCard
          icon={UserPlus}
          label="Active subscribers"
          value={overview.activeSubscribers.toLocaleString()}
          hint={`${overview.trialingUsers} on trial`}
          tone="cyan"
        />
        <StatCard
          icon={TrendingUp}
          label="Monthly recurring revenue"
          value={money.format(overview.mrr)}
          hint={`${money.format(overview.mrr * 12)} annual run rate`}
          tone="emerald"
        />
        <StatCard
          icon={AlertTriangle}
          label="Needs attention"
          value={attentionCount.toLocaleString()}
          hint={`${overview.pastDueUsers} past due · ${overview.trialsEndingSoon} trials ending`}
          tone={
            overview.pastDueUsers > 0
              ? "red"
              : overview.trialsEndingSoon > 0
                ? "amber"
                : "neutral"
          }
          href={
            overview.pastDueUsers > 0
              ? adminPath("/users?status=past_due")
              : adminPath("/users?status=trialing")
          }
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <div
            aria-hidden
            className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-emerald-400/[0.04] to-transparent"
          />
          <div className="relative mb-5 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-semibold">
                New signups
              </h2>
              <p className="text-xs text-muted-foreground">
                Last 14 days · {overview.newUsers7d} in the last 7 days
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-muted-foreground">
                {signupTotal} total
              </span>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.07] px-2.5 py-0.5 text-[11px] text-emerald-300">
                {signupAverage.toFixed(1)}/day
              </span>
            </div>
          </div>

          <div className="relative">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between"
            >
              {[0, 1, 2, 3].map((line) => (
                <span
                  key={line}
                  className="block border-t border-dashed border-white/[0.05]"
                />
              ))}
            </div>
            <div className="relative flex items-end gap-1.5">
              {overview.signups.map((day) => (
                <div
                  key={day.date}
                  className="group flex flex-1 flex-col items-center"
                  title={`${day.label}: ${day.count} signup${day.count === 1 ? "" : "s"}`}
                >
                  <span className="mb-1 text-[10px] text-muted-foreground/80 transition-colors group-hover:text-emerald-300">
                    {day.count}
                  </span>
                  <div className="flex h-28 w-full items-end">
                    <div
                      className="w-full rounded-t-md bg-gradient-to-t from-emerald-500/25 via-emerald-400/60 to-emerald-300 transition-all duration-300 group-hover:from-emerald-400/40 group-hover:to-emerald-200"
                      style={{
                        height: `${Math.max(4, (day.count / peak) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="mt-1.5 text-[9px] text-muted-foreground/70">
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-semibold">Plan mix</h2>
              <p className="text-xs text-muted-foreground">
                Subscriber distribution and recurring revenue.
              </p>
            </div>
            <span className="rounded-full border border-white/[0.09] bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-muted-foreground">
              {overview.totalUsers.toLocaleString()} users
            </span>
          </div>

          <div className="mt-5 space-y-5">
            {overview.planMix.map((plan) => {
              const activePct = (plan.active / denominator) * 100;
              const trialPct = (plan.trialing / denominator) * 100;
              const restPct = Math.max(
                0,
                (plan.total / denominator) * 100 - activePct - trialPct
              );
              return (
                <div key={plan.id}>
                  <div className="mb-1.5 flex items-center justify-between gap-2 text-sm">
                    <span className="font-medium">{plan.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {plan.total.toLocaleString()} user
                      {plan.total === 1 ? "" : "s"}
                      {plan.mrr > 0 ? ` · ${money.format(plan.mrr)}` : ""}
                    </span>
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.04]">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-emerald-300"
                      style={{ width: `${activePct}%` }}
                    />
                    <div
                      className="bg-gradient-to-r from-amber-500/70 to-amber-300/80"
                      style={{ width: `${trialPct}%` }}
                    />
                    <div
                      className="bg-white/[0.08]"
                      style={{ width: `${restPct}%` }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {plan.id === "free"
                      ? "Free tier accounts"
                      : `${plan.active} active · ${plan.trialing} trialing`}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-white/[0.06] pt-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Active
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-400/80" />
              Trial
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-white/[0.14]" />
              Free / inactive
            </span>
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-base font-semibold">
                Recent signups
              </h2>
              <p className="text-xs text-muted-foreground">
                The newest accounts in the workspace.
              </p>
            </div>
            <Link
              href={adminPath("/users")}
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 transition-colors hover:text-emerald-300"
            >
              View all
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {overview.recentUsers.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No users yet.
            </p>
          ) : (
            <div className="space-y-1">
              {overview.recentUsers.map((user) => (
                <Link
                  key={user.id}
                  href={adminPath(`/users/${user.id}`)}
                  className="group flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.04]"
                >
                  <Avatar name={user.name} email={user.email} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium transition-colors group-hover:text-emerald-300">
                      {user.name}
                    </span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {user.email}
                    </span>
                  </span>
                  <span className="hidden items-center gap-2 sm:flex">
                    <PlanBadge plan={user.plan} />
                    <StatusBadge status={user.planStatus} />
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {formatDate(user.createdAt)}
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-colors group-hover:text-emerald-300" />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <div>
            <h2 className="font-heading text-base font-semibold">
              Needs attention
            </h2>
            <p className="text-xs text-muted-foreground">
              Items worth a look this week.
            </p>
          </div>

          <div className="mt-4 space-y-2">
            <AttentionRow
              icon={CalendarClock}
              label="Trials ending in 7 days"
              value={overview.trialsEndingSoon}
              href={adminPath("/users?status=trialing")}
              tone="amber"
            />
            <AttentionRow
              icon={AlertTriangle}
              label="Past due subscriptions"
              value={overview.pastDueUsers}
              href={adminPath("/users?status=past_due")}
              tone="red"
            />
            <AttentionRow
              icon={Users}
              label="Canceled subscriptions"
              value={overview.canceledUsers}
              href={adminPath("/users?status=canceled")}
              tone="neutral"
            />
            <AttentionRow
              icon={Mail}
              label="Marketing opt-outs"
              value={overview.marketingOptOuts}
              href={adminPath("/users")}
              tone="neutral"
            />
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  tone,
  href,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint: string;
  tone: Tone;
  href?: string;
}) {
  const content = (
    <>
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.16] to-transparent"
      />
      <div className="flex items-start justify-between gap-3">
        <span
          className={`flex h-10 w-10 items-center justify-center rounded-xl border ${TONES[tone]}`}
        >
          <Icon className="h-4 w-4" />
        </span>
        {href && (
          <ArrowUpRight className="h-4 w-4 text-muted-foreground/50 transition-colors group-hover:text-foreground" />
        )}
      </div>
      <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
        {label}
      </p>
      <p className="mt-1.5 font-heading text-2xl font-bold tracking-tight">
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </>
  );

  const className =
    "group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5 transition-colors hover:border-white/[0.14] hover:bg-white/[0.03]";

  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

function AttentionRow({
  icon: Icon,
  label,
  value,
  href,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  href: string;
  tone: Tone;
}) {
  const activeTone = value > 0 ? tone : "neutral";

  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.04]"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-lg border ${TONES[activeTone]}`}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>
      <span className="flex-1 text-sm">{label}</span>
      <span
        className={`rounded-full border px-2 py-0.5 text-xs font-semibold ${
          value > 0
            ? TONES[activeTone]
            : "border-white/[0.08] bg-white/[0.03] text-muted-foreground"
        }`}
      >
        {value}
      </span>
      <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground/40 transition-colors group-hover:text-foreground" />
    </Link>
  );
}
