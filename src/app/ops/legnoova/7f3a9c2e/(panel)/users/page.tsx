import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Filter,
  Mail,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { getAdminUsers } from "@/lib/admin/data";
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

const inputClass =
  "h-10 w-full rounded-xl border border-white/[0.12] bg-white/[0.03] px-3 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-colors focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/15";

const selectClass =
  "h-10 w-full appearance-none rounded-xl border border-white/[0.12] bg-white/[0.03] px-3 text-sm text-foreground outline-none transition-colors focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/15";

export default async function AdminUsersPage({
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

  let data: Awaited<ReturnType<typeof getAdminUsers>> | null = null;
  let error: string | null = null;

  try {
    data = await getAdminUsers({ q, plan, status, page });
  } catch (err) {
    console.error("Admin users load error:", err);
    error = "Could not load users.";
  }

  const filtered = Boolean(q || plan || status);

  function pageHref(target: number) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (plan) params.set("plan", plan);
    if (status) params.set("status", status);
    if (target > 1) params.set("page", String(target));
    const suffix = params.toString();
    return `${adminPath("/users")}${suffix ? `?${suffix}` : ""}`;
  }

  function clearHref(remove: "q" | "plan" | "status") {
    const params = new URLSearchParams();
    if (q && remove !== "q") params.set("q", q);
    if (plan && remove !== "plan") params.set("plan", plan);
    if (status && remove !== "status") params.set("status", status);
    const suffix = params.toString();
    return `${adminPath("/users")}${suffix ? `?${suffix}` : ""}`;
  }

  const from =
    data && data.total > 0 ? (data.page - 1) * data.pageSize + 1 : 0;
  const to = data ? Math.min(data.page * data.pageSize, data.total) : 0;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400/80">
            Accounts
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold">Users</h1>
          <p className="text-sm text-muted-foreground">
            {data
              ? `${data.total.toLocaleString()} user${data.total === 1 ? "" : "s"}${filtered ? " matching your filters" : ""}`
              : "Search, review and manage accounts."}
          </p>
        </div>
        <Link
          href={adminPath("/emails")}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400"
        >
          <Mail className="h-4 w-4" />
          Email users
        </Link>
      </header>

      <form
        action={adminPath("/users")}
        method="get"
        className="mb-5 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4"
      >
        <div className="grid gap-3 md:grid-cols-[1.6fr_1fr_1fr_auto] md:items-end">
          <div>
            <label
              htmlFor="user-search"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              Search
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                id="user-search"
                name="q"
                defaultValue={q}
                placeholder="Name or email"
                className={`${inputClass} pl-9`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="user-plan"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              Plan
            </label>
            <select
              id="user-plan"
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
              htmlFor="user-status"
              className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
            >
              Status
            </label>
            <select
              id="user-status"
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
                href={adminPath("/users")}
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
            <Link
              href={clearHref("q")}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-2.5 py-1 text-[11px] text-emerald-200 transition-colors hover:bg-emerald-400/[0.14]"
            >
              Search: {q}
              <X className="h-3 w-3" />
            </Link>
          )}
          {plan && (
            <Link
              href={clearHref("plan")}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-2.5 py-1 text-[11px] text-emerald-200 transition-colors hover:bg-emerald-400/[0.14]"
            >
              Plan: {planFilterLabel(plan)}
              <X className="h-3 w-3" />
            </Link>
          )}
          {status && (
            <Link
              href={clearHref("status")}
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.08] px-2.5 py-1 text-[11px] text-emerald-200 transition-colors hover:bg-emerald-400/[0.14]"
            >
              Status: {statusFilterLabel(status)}
              <X className="h-3 w-3" />
            </Link>
          )}
          <Link
            href={adminPath("/users")}
            className="text-[11px] text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            Clear all
          </Link>
        </div>
      )}

      {error && (
        <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {!data ? null : data.users.length === 0 ? (
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-10 text-center">
          <SlidersHorizontal className="mx-auto h-6 w-6 text-muted-foreground" />
          <p className="mt-3 text-sm font-medium">No users found</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try a different search or clear the filters.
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
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Marketing</th>
                  <th className="px-4 py-3 font-medium">Joined</th>
                  <th className="px-5 py-3 text-right font-medium">Open</th>
                </tr>
              </thead>
              <tbody>
                {data.users.map((user) => (
                  <tr
                    key={user.id}
                    className="group border-b border-white/[0.04] transition-colors last:border-0 hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-3">
                      <Link
                        href={adminPath(`/users/${user.id}`)}
                        className="flex items-center gap-3"
                      >
                        <Avatar
                          name={user.name}
                          email={user.email}
                          size="sm"
                        />
                        <span className="min-w-0">
                          <span className="block truncate font-medium group-hover:text-emerald-300">
                            {user.name}
                          </span>
                          <span className="block truncate text-xs text-muted-foreground">
                            {user.email}
                          </span>
                        </span>
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <PlanBadge plan={user.plan} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={user.planStatus} />
                      {!user.planStatus && (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`text-xs ${
                          user.marketingOptOut
                            ? "text-amber-300"
                            : "text-muted-foreground"
                        }`}
                      >
                        {user.marketingOptOut ? "Opted out" : "Subscribed"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={adminPath(`/users/${user.id}`)}
                        aria-label={`Open ${user.email}`}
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

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] px-5 py-3 text-xs text-muted-foreground">
            <span>
              Showing {from}–{to} of {data.total.toLocaleString()} ·{" "}
              {data.pageSize} per page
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
