"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { adminPath } from "@/lib/admin/paths";

const selectClass =
  "h-10 w-full rounded-xl border border-white/[0.12] bg-white/[0.03] px-3 text-sm text-foreground outline-none transition-colors focus:border-emerald-500/50 focus:ring-2 focus:ring-emerald-500/15 disabled:opacity-50";

const PLAN_OPTIONS = [
  { value: "free", label: "Free" },
  { value: "analyze", label: "Forex Essentials ($29/mo)" },
  { value: "broker", label: "MT5 Automation ($59/mo)" },
];

const STATUS_OPTIONS = ["active", "trialing", "past_due", "canceled"];

export function UserActions({
  userId,
  initialPlan,
  initialStatus,
  initialMarketingOptOut,
}: {
  userId: string;
  initialPlan: string | null;
  initialStatus: string | null;
  initialMarketingOptOut: boolean;
}) {
  const router = useRouter();
  const [plan, setPlan] = useState(initialPlan ?? "free");
  const [status, setStatus] = useState(initialStatus ?? "active");
  const [optedOut, setOptedOut] = useState(initialMarketingOptOut);
  const [saving, setSaving] = useState(false);
  const [savingMarketing, setSavingMarketing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState("");

  async function patch(payload: Record<string, unknown>) {
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Could not save changes.");
    }
    return data;
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    try {
      await patch({
        plan: plan === "free" ? null : plan,
        planStatus: plan === "free" ? null : status,
      });
      toast.success("Subscription updated");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save changes.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleMarketing() {
    setSavingMarketing(true);
    setError("");
    const next = !optedOut;
    try {
      await patch({ marketingOptOut: next });
      setOptedOut(next);
      toast.success(next ? "User opted out of marketing" : "User opted back in");
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not save changes.";
      setError(message);
      toast.error(message);
    } finally {
      setSavingMarketing(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    setError("");
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Could not delete this user.");
      }
      toast.success("User deleted");
      router.push(adminPath("/users"));
      router.refresh();
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not delete this user.";
      setError(message);
      toast.error(message);
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <div>
          <label
            htmlFor="user-plan"
            className="mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground"
          >
            Plan
          </label>
          <select
            id="user-plan"
            value={plan}
            onChange={(event) => {
              const next = event.target.value;
              setPlan(next);
              if (next !== "free" && !initialStatus) setStatus("active");
            }}
            className={selectClass}
          >
            {PLAN_OPTIONS.map((option) => (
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
            Subscription status
          </label>
          <select
            id="user-status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
            disabled={plan === "free"}
            className={selectClass}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option.replace("_", " ")}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save subscription
        </button>
        <p className="text-[11px] leading-5 text-muted-foreground">
          Manual changes here do not update Paddle. Use this only for support
          fixes.
        </p>
      </div>

      <div className="border-t border-white/[0.06] pt-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium">Marketing emails</p>
            <p className="text-xs text-muted-foreground">
              {optedOut ? "Opted out" : "Subscribed"}
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={!optedOut}
            onClick={toggleMarketing}
            disabled={savingMarketing}
            className={`relative h-6 w-11 rounded-full transition-colors disabled:opacity-60 ${
              optedOut ? "bg-white/[0.12]" : "bg-emerald-500"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                optedOut ? "left-0.5" : "left-[22px]"
              }`}
            />
          </button>
        </div>
      </div>

      {error && (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300">
          {error}
        </p>
      )}

      <div className="border-t border-red-500/10 pt-4">
        {confirmDelete ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/[0.06] p-3">
            <p className="text-xs leading-5 text-red-200">
              This permanently deletes the user, their payments, analyses,
              accounts and related data.
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-red-500 px-3 text-xs font-semibold text-white transition-colors hover:bg-red-400 disabled:opacity-60"
              >
                {deleting ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Trash2 className="h-3.5 w-3.5" />
                )}
                Delete permanently
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
                className="inline-flex h-9 items-center justify-center rounded-lg border border-white/[0.12] px-3 text-xs text-muted-foreground transition-colors hover:bg-white/[0.04] hover:text-foreground"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-2 text-xs font-medium text-red-400 transition-colors hover:text-red-300"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Delete user
          </button>
        )}
      </div>
    </div>
  );
}
