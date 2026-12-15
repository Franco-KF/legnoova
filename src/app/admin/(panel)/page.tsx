import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarClock,
  CreditCard,
  Mail,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { getAdminOverview } from "@/lib/admin/data";
import {
  formatDate,
  initials,
  PlanBadge,
  StatusBadge,
} from "@/components/admin/admin-badges";

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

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

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400/80">
            Command center
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Live snapshot of users, subscriptions and saved cards.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/users"
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-4 text-sm font-medium transition-colors hover:bg-white/[0.06]"
          >
            <Users className="h-4 w-4" />
            Manage users
          </Link>
          <Link
            href="/admin/emails"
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
        />
        <StatCard
          icon={UserPlus}
          label="Paid subscribers"
          value={overview.activeSubscribers.toLocaleString()}
          hint={`${overview.trialingUsers} on trial`}
        />
        <StatCard
          icon={TrendingUp}
          label="MRR (active)"
          value={money.format(overview.mrr)}
          hint={`${overview.pastDueUsers} past due`}
        />
        <StatCard
          icon={CreditCard}
          label="Saved cards"
          value={overview.savedCards.toLocaleString()}
          hint={`${overview.marketingOptOuts} marketing opt-outs`}
        />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.35fr_1fr]">
        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-semibold">
                New signups
              </h2>
              <p className="text-xs text-muted-foreground">
                Last 14 days · {overview.newUsers7d} in the last 7 days
              </p>
            </div>
            <span className="rounded-full border border-white/[0.1] px-2.5 py-0.5 text-[11px] text-muted-foreground">
              {overview.signups.reduce((sum, day) => sum + day.count, 0)} total
            </span>
          </div>

          <div className="flex items-end gap-1.5">
            {overview.signups.map((day) => (
              <div
                key={day.date}
                className="group flex flex-1 flex-col items-center"
                title={`${day.label}: ${day.count} signup${day.count === 1 ? "" : "s"}`}
              >
                <span className="mb-1 text-[10px] text-muted-foreground/80">
                  {day.count}
                </span>
                <div className="flex h-28 w-full items-end">
                  <div
                    className="w-full rounded-md bg-gradient-to-t from-emerald-500/30 to-emerald-400/80 transition-all group-hover:to-emerald-300"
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
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <h2 className="font-heading text-base font-semibold">Plan mix</h2>
          <p className="text-xs text-muted-foreground">
            Subscriber distribution and monthly recurring revenue.
          </p>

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
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="font-medium">{plan.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {plan.total.toLocaleString()} user
                      {plan.total === 1 ? "" : "s"}
                      {plan.mrr > 0 ? ` · ${money.format(plan.mrr)}` : ""}
                    </span>
                  </div>
                  <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.04]">
                    <div
                      className="bg-emerald-400"
                      style={{ width: `${activePct}%` }}
                    />
                    <div
                      className="bg-amber-400/80"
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

          <div className="mt-5 flex items-center gap-3 border-t border-white/[0.06] pt-4 text-xs text-muted-foreground">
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
            <h2 className="font-heading text-base font-semibold">
              Recent signups
            </h2>
            <Link
              href="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 hover:text-emerald-300"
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
                  href={`/admin/users/${user.id}`}
                  className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.04]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-xs font-semibold text-emerald-300">
                    {initials(user.name)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">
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
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <h2 className="font-heading text-base font-semibold">
            Needs attention
          </h2>
          <p className="text-xs text-muted-foreground">
            Things worth a look this week.
          </p>

          <div className="mt-4 space-y-2">
            <AttentionRow
              icon={CalendarClock}
              label="Trials ending in 7 days"
              value={overview.trialsEndingSoon}
              href="/admin/users?status=trialing"
            />
            <AttentionRow
              icon={TrendingUp}
              label="Past due subscriptions"
              value={overview.pastDueUsers}
              href="/admin/users?status=past_due"
            />
            <AttentionRow
              icon={Users}
              label="Canceled subscriptions"
              value={overview.canceledUsers}
              href="/admin/users?status=canceled"
            />
            <AttentionRow
              icon={Mail}
              label="Marketing opt-outs"
              value={overview.marketingOptOuts}
              href="/admin/users"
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
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <Icon className="h-4 w-4 text-emerald-400" />
        {label}
      </div>
      <p className="mt-3 font-heading text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

function AttentionRow({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: typeof Users;
  label: string;
  value: number;
  href: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2.5 transition-colors hover:border-white/[0.12] hover:bg-white/[0.04]"
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="flex-1 text-sm">{label}</span>
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
          value > 0
            ? "bg-emerald-500/10 text-emerald-300"
            : "bg-white/[0.04] text-muted-foreground"
        }`}
      >
        {value}
      </span>
    </Link>
  );
}
