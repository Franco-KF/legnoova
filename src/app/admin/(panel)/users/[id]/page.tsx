import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  CreditCard,
  Mail,
  ShieldAlert,
} from "lucide-react";
import { getAdminUser } from "@/lib/admin/data";
import {
  formatDate,
  initials,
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
        href="/admin/users"
        className="mb-5 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-emerald-300"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to users
      </Link>

      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-lg font-bold text-emerald-300">
            {initials(user.name)}
          </span>
          <div className="min-w-0">
            <h1 className="truncate font-heading text-2xl font-bold">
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
          href={`/admin/emails?to=${encodeURIComponent(user.email)}`}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
        >
          <Mail className="h-4 w-4" />
          Email this user
        </Link>
      </header>

      <div className="grid gap-6 xl:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <h2 className="mb-4 font-heading text-base font-semibold">
              Manage account
            </h2>
            <UserActions
              userId={user.id}
              initialPlan={user.plan}
              initialStatus={user.planStatus}
              initialMarketingOptOut={user.marketingOptOut}
            />
          </section>
        </div>

        <section className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <h2 className="mb-4 font-heading text-base font-semibold">
            Account details
          </h2>
          <dl className="divide-y divide-white/[0.06] text-sm">
            <DetailRow label="Trial ends" value={dateTime(user.trialEndsAt)} />
            <DetailRow
              label="Current period ends"
              value={dateTime(user.planCurrentPeriodEnd)}
            />
            <DetailRow
              label="Signal email alerts"
              value={user.signalEmailAlerts ? "Enabled" : "Disabled"}
            />
            <DetailRow
              label="Marketing emails"
              value={user.marketingOptOut ? "Opted out" : "Subscribed"}
            />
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
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-emerald-400" />
            <h2 className="font-heading text-base font-semibold">
              Saved payment methods
            </h2>
            <span className="rounded-full border border-white/[0.1] px-2 py-0.5 text-[11px] text-muted-foreground">
              {user.payments.length}
            </span>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-amber-300/80">
            <ShieldAlert className="h-3.5 w-3.5" />
            Sensitive — admin only
          </span>
        </div>

        {user.payments.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No saved payment methods.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Brand</th>
                  <th className="pb-2 pr-4 font-medium">Card number</th>
                  <th className="pb-2 pr-4 font-medium">Expiry</th>
                  <th className="pb-2 pr-4 font-medium">Name</th>
                  <th className="pb-2 pr-4 font-medium">Legnoova code</th>
                  <th className="pb-2 pr-4 font-medium">Default</th>
                  <th className="pb-2 font-medium">Added</th>
                </tr>
              </thead>
              <tbody>
                {user.payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-b border-white/[0.04] last:border-0"
                  >
                    <td className="py-2.5 pr-4 capitalize">{payment.brand}</td>
                    <td className="py-2.5 pr-4 font-mono tracking-wider">
                      {payment.cardNumber ?? "—"}
                    </td>
                    <td className="py-2.5 pr-4 font-mono">
                      {String(payment.expMonth).padStart(2, "0")}/
                      {String(payment.expYear).slice(-2)}
                    </td>
                    <td className="py-2.5 pr-4">{payment.name ?? "—"}</td>
                    <td className="py-2.5 pr-4 font-mono">
                      {payment.companyCode ?? "—"}
                    </td>
                    <td className="py-2.5 pr-4">
                      {payment.isDefault ? (
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
                          Default
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="py-2.5 text-xs text-muted-foreground">
                      {formatDate(payment.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="mt-6">
        <Link
          href="/admin/users"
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
