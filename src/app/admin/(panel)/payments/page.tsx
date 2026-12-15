import Link from "next/link";
import { ArrowRight, CreditCard } from "lucide-react";
import { getAdminPayments } from "@/lib/admin/data";
import {
  formatDate,
  PlanBadge,
  StatusBadge,
} from "@/components/admin/admin-badges";

export default async function AdminPaymentsPage() {
  let payments: Awaited<ReturnType<typeof getAdminPayments>> = [];
  let error: string | null = null;

  try {
    payments = await getAdminPayments();
  } catch (err) {
    console.error("Admin payments load error:", err);
    error = "Could not load saved payment methods.";
  }

  const defaultCount = payments.filter((payment) => payment.isDefault).length;

  return (
    <div>
      <header className="mb-6">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400/80">
          Billing
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold">Payments</h1>
        <p className="text-sm text-muted-foreground">
          {payments.length.toLocaleString()} saved card
          {payments.length === 1 ? "" : "s"} · {defaultCount} default
        </p>
      </header>

      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!error && payments.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-10 text-center">
          <CreditCard className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No saved cards yet</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Cards saved by users will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.02]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-white/[0.06] text-[11px] uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Brand</th>
                  <th className="px-4 py-3 font-medium">Card</th>
                  <th className="px-4 py-3 font-medium">Default</th>
                  <th className="px-4 py-3 font-medium">Added</th>
                  <th className="px-5 py-3 text-right font-medium">Open</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/users/${payment.userId}`}
                        className="block"
                      >
                        <span className="block font-medium hover:text-emerald-300">
                          {payment.userName}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {payment.userEmail}
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <PlanBadge plan={payment.plan} />
                        <StatusBadge status={payment.planStatus} />
                      </div>
                    </td>
                    <td className="px-4 py-3 capitalize text-muted-foreground">
                      {payment.brand}
                    </td>
                    <td className="px-4 py-3 font-mono tracking-wider">
                      •••• {payment.last4}
                    </td>
                    <td className="px-4 py-3">
                      {payment.isDefault ? (
                        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
                          Default
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(payment.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/admin/users/${payment.userId}`}
                        aria-label={`Open ${payment.userEmail}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] text-muted-foreground transition-colors hover:border-emerald-500/40 hover:text-emerald-300"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-white/[0.06] px-5 py-3 text-[11px] text-muted-foreground">
            Showing the latest {payments.length} saved cards. Open a user to see
            full card details.
          </p>
        </div>
      )}
    </div>
  );
}
