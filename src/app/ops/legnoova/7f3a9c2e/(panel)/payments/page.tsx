import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Filter,
  Lock,
  Search,
  TrendingUp,
  Users,
  Wallet,
  X,
} from "lucide-react";
import {
  getAdminBillingSummary,
  getAdminPayments,
  type AdminPaymentRow,
} from "@/lib/admin/data";
import { adminPath } from "@/lib/admin/paths";
import {
  PLAN_FILTERS,
  STATUS_FILTERS,
  planFilterLabel,
  statusFilterLabel,
} from "@/lib/admin/filter-options";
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

const inputClass =
  "h-10 w-full rounded-xl border border-white/[0.12] bg-white/[0.03] px-3 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/15";

const selectClass =
  "h-10 w-full appearance-none rounded-xl border border-white/[0.12] bg-white/[0.03] px-3 text-sm text-foreground outline-none transition-colors focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/15";

export default async function AdminPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    plan?: string;
    status?: string;
    page?: string;
  }>;
}) {
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const plan = sp.plan ?? "";
  const status = sp.status ?? "";
  const page = Number.parseInt(sp.page ?? "1", 10) || 1;

  let data: Awaited<ReturnType<typeof getAdminPayments>> | null = null;
  let summary: Awaited<ReturnType<typeof getAdminBillingSummary>> | null = null;
  let error: string | null = null;

  try {
    [data, summary] = await Promise.all([
      getAdminPayments({ q, plan, status, page }),
      getAdminBillingSummary(),
    ]);
  } catch (err) {
    console.error("Admin billing load error:", err);
    error = "Could not load billing data.";
  }

  const filtered = Boolean(q || plan || status);

  function pageHref(target: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (plan) params.set("plan", plan);
    if (status) params.set("status", status);
    if (target > 1) params.set("page", String(target));
    const suffix = params.toString();
    return `${adminPath("/payments")}${suffix ? `?${suffix}` : ""}`;
  }

  function clearHref(remove: "q" | "plan" | "status") {
    const params = new URLSearchParams();
    if (q && remove !== "q") params.set("q", q);
    if (plan && remove !== "plan") params.set("plan", plan);
    if (status && remove !== "status") params.set("status", status);
    const suffix = params.toString();
    return `${adminPath("/payments")}${suffix ? `?${suffix}` : ""}`;
  }

  const from = data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0;
  const to = data ? Math.min(data.page * data.pageSize, data.total) : 0;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400/80">
            Revenue
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold">Billing</h1>
          <p className="text-sm text-muted-foreground">
            Subscription state and saved payment methods. Charges and invoices
            are managed in Paddle.
          </p>
        </div>
        <Link
          href={adminPath("/users")}
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.03] px-4 text-sm font-medium transition-colors hover:bg-white/[0.06]"
        >
          <Users className="h-4 w-4" />
          View customers
        </Link>
      </header>

      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {summary && (
        <div className="mb-5 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.07] sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCell
            icon={TrendingUp}
            label="Monthly recurring revenue"
            value={money.format(summary.mrr)}
            hint={`${money.format(summary.mrr * 12)} annual run rate`}
            tone="text-emerald-300"
          />
          <SummaryCell
            icon={Users}
            label="Active subscriptions"
            value={summary.activeSubscribers.toLocaleString()}
            hint={`${summary.trialingUsers} currently trialing`}
            tone="text-cyan-300"
          />
          <SummaryCell
            icon={AlertTriangle}
            label="Past due"
            value={summary.pastDueUsers.toLocaleString()}
            hint={
              summary.pastDueUsers > 0
                ? "Requires follow-up"
                : "No failed payments"
            }
            tone={
              summary.pastDueUsers > 0 ? "text-red-300" : "text-muted-foreground"
            }
          />
          <SummaryCell
            icon={Wallet}
            label="Saved methods"
            value={summary.savedMethods.toLocaleString()}
            hint="Card details are masked"
            tone="text-amber-300"
          />
        </div>
      )}

      <form
        action={adminPath("/payments")}
        method="get"
        className="mb-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4"
      >
        <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr_auto] md:items-end">
          <div>
            <label
              htmlFor="billing-search"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              Customer
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="billing-search"
                name="q"
                defaultValue={q}
                placeholder="Name or email"
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="billing-plan"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              Plan
            </label>
            <select
              id="billing-plan"
              name="plan"
              defaultValue={plan}
              className={selectClass}
            >
              {PLAN_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="billing-status"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              Subscription
            </label>
            <select
              id="billing-status"
              name="status"
              defaultValue={status}
              className={selectClass}
            >
              {STATUS_FILTERS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
            >
              <Filter className="h-4 w-4" />
              Apply
            </button>
            {filtered && (
              <Link
                href={adminPath("/payments")}
                className="inline-flex h-10 items-center rounded-xl border border-white/[0.12] px-3 text-sm text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
              >
                Reset
              </Link>
            )}
          </div>
        </div>
      </form>

      {filtered && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
            Active filters
          </span>
          {q && (
            <FilterChip
              label={`Customer: ${q}`}
              href={clearHref("q")}
            />
          )}
          {plan && (
            <FilterChip
              label={`Plan: ${planFilterLabel(plan)}`}
              href={clearHref("plan")}
            />
          )}
          {status && (
            <FilterChip
              label={`Status: ${statusFilterLabel(status)}`}
              href={clearHref("status")}
            />
          )}
          <Link
            href={adminPath("/payments")}
            className="text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Clear all
          </Link>
        </div>
      )}

      {!data ? null : data.payments.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-10 text-center">
          <CreditCard className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">
            {filtered
              ? "No payment methods match these filters"
              : "No saved payment methods yet"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {filtered
              ? "Try a different customer, plan or subscription status."
              : "When customers add a card at checkout, it will appear here."}
          </p>
          {filtered && (
            <Link
              href={adminPath("/payments")}
              className="mt-4 inline-flex h-9 items-center rounded-xl border border-white/[0.12] px-3 text-xs text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
            >
              Clear filters
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium">Subscription</th>
                  <th className="px-4 py-3 font-medium">Payment method</th>
                  <th className="px-4 py-3 font-medium">Saved</th>
                  <th className="px-5 py-3 text-right font-medium">
                    <span className="sr-only">Open</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="group border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3">
                      <CustomerCell payment={payment} />
                    </td>
                    <td className="px-4 py-3">
                      {payment.userExists ? (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <PlanBadge plan={payment.plan} />
                          <StatusBadge status={payment.planStatus} />
                        </div>
                      ) : (
                        <span className="text-xs text-muted-foreground">
                          No account
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <MethodCell payment={payment} />
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(payment.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {payment.userExists ? (
                        <Link
                          href={adminPath(`/users/${payment.userId}`)}
                          aria-label={`Open ${payment.userEmail}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-muted-foreground transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                        >
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.06] text-muted-foreground/30">
                          <ArrowRight className="h-4 w-4" />
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5" />
              Showing {from}–{to} of {data.total.toLocaleString()} · only
              masked card details are visible
            </span>
            <div className="flex items-center gap-2">
              {data.page > 1 ? (
                <Link
                  href={pageHref(data.page - 1)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.12] px-2.5 transition-colors hover:bg-white/[0.04] hover:text-foreground"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </Link>
              ) : (
                <span className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.06] px-2.5 opacity-40">
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </span>
              )}
              <span className="px-1">
                {data.page} / {data.pages}
              </span>
              {data.page < data.pages ? (
                <Link
                  href={pageHref(data.page + 1)}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.12] px-2.5 transition-colors hover:bg-white/[0.04] hover:text-foreground"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <span className="inline-flex h-8 items-center gap-1 rounded-lg border border-white/[0.06] px-2.5 opacity-40">
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CustomerCell({ payment }: { payment: AdminPaymentRow }) {
  const body = (
    <>
      <Avatar name={payment.userName} email={payment.userEmail} size="sm" />
      <span className="min-w-0">
        <span className="block truncate font-medium transition-colors group-hover:text-emerald-300">
          {payment.userName}
        </span>
        <span className="block truncate text-xs text-muted-foreground">
          {payment.userEmail}
        </span>
      </span>
    </>
  );

  return payment.userExists ? (
    <Link
      href={adminPath(`/users/${payment.userId}`)}
      className="flex items-center gap-3"
    >
      {body}
    </Link>
  ) : (
    <div className="flex items-center gap-3">{body}</div>
  );
}

function MethodCell({ payment }: { payment: AdminPaymentRow }) {
  const body = (
    <>
      <span className="flex h-9 w-12 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-muted-foreground">
        <CreditCard className="h-4 w-4" />
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-medium capitalize">
            {payment.brand && payment.brand !== "unknown"
              ? payment.brand
              : "Card"}
          </span>
          {payment.last4 ? (
            <span className="font-mono text-xs tracking-wider text-muted-foreground">
              •••• {payment.last4}
            </span>
          ) : (
            <span className="text-[11px] text-muted-foreground">on file</span>
          )}
        </span>
        <span className="mt-0.5 block text-[11px] text-muted-foreground">
          {payment.isDefault
            ? "Primary payment method"
            : "Backup payment method"}
        </span>
      </span>
    </>
  );

  return payment.userExists ? (
    <Link
      href={adminPath(`/users/${payment.userId}`)}
      className="flex items-center gap-3"
    >
      {body}
    </Link>
  ) : (
    <div className="flex items-center gap-3">{body}</div>
  );
}

function SummaryCell({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof Users;
  label: string;
  value: string;
  hint: string;
  tone: string;
}) {
  return (
    <div className="bg-[#0a100e] p-4">
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
        <Icon className={`h-3.5 w-3.5 ${tone}`} />
        {label}
      </div>
      <p className="mt-2 font-heading text-xl font-bold tracking-tight">
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>
    </div>
  );
}

function FilterChip({ label, href }: { label: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-2.5 py-1 text-[11px] text-emerald-200 transition-colors hover:bg-emerald-400/[0.14]"
    >
      {label}
      <X className="h-3 w-3" />
    </Link>
  );
}
