import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  CreditCard,
  Lock,
  Mail,
  Wrench,
} from "lucide-react";
import { getAdminUser } from "@/lib/admin/data";
import { adminPath } from "@/lib/admin/paths";
import {
  Avatar,
  formatDate,
  PlanBadge,
  StatusBadge,
} from "@/components/admin/admin-badges";
import { UserActions } from "@/components/admin/user-actions";

function dateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function cardExpiry(month: number, year: number): string {
  if (!month || !year) return "—";
  return `${String(month).padStart(2, "0")}/${String(year).slice(-2)}`;
}

export default async function AdminUserPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getAdminUser(id);

  if (!user) notFound();

  return (
    <div>
      <Link
          href={adminPath("/users")}
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to users
      </Link>

      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <Avatar name={user.name} email={user.email} size="lg" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-400/70">
              Customer profile
            </p>
            <h1 className="mt-0.5 truncate font-heading text-2xl font-bold">
              {user.name}
            </h1>
            <p className="truncate text-sm text-muted-foreground">
              {user.email}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <PlanBadge plan={user.plan} />
              <StatusBadge status={user.planStatus} />
              <span className="text-xs text-muted-foreground">
                Joined {formatDate(user.createdAt)}
              </span>
            </div>
          </div>
        </div>
        <Link
          href={adminPath(`/emails?to=${encodeURIComponent(user.email)}`)}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
        >
          <Mail className="h-4 w-4" />
          Email this user
        </Link>
      </header>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.6fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <h2 className="mb-1 font-heading text-base font-semibold">
              Manage account
            </h2>
            <p className="mb-4 text-xs text-muted-foreground">
              Manual support overrides for plan and marketing preferences.
            </p>
            <UserActions
              userId={user.id}
              initialPlan={user.plan}
              initialStatus={user.planStatus}
              initialMarketingOptOut={user.marketingOptOut}
            />
          </section>
        </div>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <h2 className="font-heading text-base font-semibold">
            Account details
          </h2>
          <p className="text-xs text-muted-foreground">
            Billing, preferences and automation configuration.
          </p>

          <div className="mt-5 space-y-6">
            <div>
              <h3 className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/60">
                Subscription
              </h3>
              <dl className="divide-y divide-white/[0.06] text-sm">
                <DetailRow
                  label="Trial ends"
                  value={dateTime(user.trialEndsAt)}
                />
                <DetailRow
                  label="Current period ends"
                  value={dateTime(user.planCurrentPeriodEnd)}
                />
              </dl>

              <details className="group mt-3 rounded-xl border border-white/[0.06] bg-white/[0.015]">
                <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-[11px] text-muted-foreground transition-colors hover:text-foreground">
                  Advanced billing identifiers
                  <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" />
                </summary>
                <dl className="divide-y divide-white/[0.06] border-t border-white/[0.06] px-3 text-sm">
                  <DetailRow
                    label="Paddle customer"
                    value={user.paddleCustomerId ?? "—"}
                    mono
                  />
                  <DetailRow
                    label="Paddle subscription"
                    value={user.paddleSubscriptionId ?? "—"}
                    mono
                  />
                </dl>
              </details>
            </div>

            <div>
              <h3 className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/60">
                <Mail className="h-3 w-3" />
                Preferences
              </h3>
              <dl className="divide-y divide-white/[0.06] text-sm">
                <DetailRow
                  label="Signal email alerts"
                  value={user.signalEmailAlerts ? "Enabled" : "Disabled"}
                />
                <DetailRow
                  label="Marketing emails"
                  value={user.marketingOptOut ? "Opted out" : "Subscribed"}
                />
              </dl>
            </div>

            <div>
              <h3 className="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/60">
                <Wrench className="h-3 w-3" />
                MT5 automation
              </h3>
              <dl className="divide-y divide-white/[0.06] text-sm">
                <DetailRow
                  label="Automation"
                  value={
                    user.brokerAutomationEnabled
                      ? `Enabled${user.brokerAutomationMode ? ` · ${user.brokerAutomationMode}` : ""}`
                      : "Disabled"
                  }
                />
                <DetailRow
                  label="Risk per trade"
                  value={
                    user.brokerRiskPercent != null
                      ? `${user.brokerRiskPercent}%`
                      : "—"
                  }
                />
                <DetailRow
                  label="MT5 last heartbeat"
                  value={dateTime(user.mt5LastHeartbeatAt)}
                />
              </dl>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-400" />
            <h2 className="font-heading text-base font-semibold">
              Payment methods
            </h2>
            <span className="rounded-full border border-white/[0.1] px-2 py-0.5 text-[11px] text-muted-foreground">
              {user.payments.length}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Lock className="h-3.5 w-3.5" />
            Card numbers are masked for security
          </span>
        </div>

        {user.payments.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No saved payment methods.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {user.payments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-start gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
              >
                <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground">
                  <CreditCard className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium capitalize">
                      {payment.brand && payment.brand !== "unknown"
                        ? payment.brand
                        : "Card"}
                    </span>
                    {payment.last4 ? (
                      <span className="font-mono text-xs tracking-wider text-muted-foreground">
                        •••• {payment.last4}
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">
                        on file
                      </span>
                    )}
                    {payment.isDefault && (
                      <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                        Primary
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Expires {cardExpiry(payment.expMonth, payment.expYear)}
                    {payment.name ? ` · ${payment.name}` : ""}
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground/70">
                    Saved {formatDate(payment.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="mt-6">
        <Link
        href={adminPath("/users")}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-emerald-300"
        >
          Back to all users
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2.5">
      <dt className="text-muted-foreground">{label}</dt>
      <dd
        className={`max-w-[60%] break-all text-right ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value}
      </dd>
    </div>
  );
}
