"use client";

import { useMemo, useState } from "react";
import {
  Eye,
  Loader2,
  Mail,
  Megaphone,
  Rocket,
  Send,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import type { MarketingTemplate } from "@/emails/marketing";
import {
  EMAIL_AUDIENCES,
  parseEmailList,
  type EmailAudience,
} from "@/lib/admin/audience-options";

interface AudienceCounts {
  all: number;
  free: number;
  subscribers: number;
  canceled: number;
}

interface SendResult {
  template: string;
  audience: string;
  total: number;
  attempted: number;
  capped: number | null;
  sent: number;
  skipped: number;
  failed: number;
}

const CATEGORY_ICONS: Record<MarketingTemplate["category"], LucideIcon> = {
  Lifecycle: Sparkles,
  Revenue: TrendingUp,
  Marketing: Megaphone,
  Product: Rocket,
};

const inputClass =
  "flex h-11 w-full rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

const textareaClass =
  "flex w-full resize-y rounded-xl border border-white/[0.14] bg-white/[0.04] px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 outline-none transition-all focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20";

export function EmailComposer({
  templates,
  counts,
  initialEmails = [],
}: {
  templates: MarketingTemplate[];
  counts: AudienceCounts;
  initialEmails?: string[];
}) {
  const first = templates[0];
  const [selectedId, setSelectedId] = useState(first?.id ?? "promo");
  const [subject, setSubject] = useState(first?.defaultSubject ?? "");
  const [headline, setHeadline] = useState(first?.defaultHeadline ?? "");
  const [message, setMessage] = useState(first?.defaultMessage ?? "");
  const [ctaLabel, setCtaLabel] = useState(first?.defaultCtaLabel ?? "");
  const [ctaUrl, setCtaUrl] = useState(first?.defaultCtaPath ?? "/app");
  const [audience, setAudience] = useState<EmailAudience>(
    initialEmails.length > 0 ? "specific" : "all"
  );
  const [emails, setEmails] = useState(initialEmails.join(", "));
  const [preview, setPreview] = useState<{
    subject: string;
    html: string;
  } | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<SendResult | null>(null);
  const [error, setError] = useState("");

  const selected =
    templates.find((template) => template.id === selectedId) ?? first;

  const specificCount = useMemo(() => parseEmailList(emails).length, [emails]);
  const recipientCount =
    audience === "specific" ? specificCount : counts[audience];

  function chooseTemplate(template: MarketingTemplate) {
    setSelectedId(template.id);
    setSubject(template.defaultSubject);
    setHeadline(template.defaultHeadline);
    setMessage(template.defaultMessage);
    setCtaLabel(template.defaultCtaLabel);
    setCtaUrl(template.defaultCtaPath);
    setPreview(null);
    setResult(null);
    setConfirming(false);
    setError("");
  }

  function buildPayload() {
    return {
      templateId: selectedId,
      subject,
      headline,
      message,
      ctaLabel,
      ctaUrl,
    };
  }

  async function handlePreview() {
    setPreviewLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/emails/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildPayload()),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not build the preview.");
        toast.error("Preview failed");
        return;
      }
      setPreview({ subject: data.subject, html: data.html });
    } catch {
      setError("Could not build the preview.");
      toast.error("Preview failed");
    } finally {
      setPreviewLoading(false);
    }
  }

  async function handleSend() {
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/admin/emails/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildPayload(),
          audience,
          emails,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not send the emails.");
        toast.error("Send failed");
        return;
      }
      setResult(data);
      setConfirming(false);
      toast.success(`Sent ${data.sent} email${data.sent === 1 ? "" : "s"}`);
    } catch {
      setError("Could not send the emails.");
      toast.error("Send failed");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Template library
        </h2>
        <div className="space-y-3">
          {templates.map((template) => {
            const Icon = CATEGORY_ICONS[template.category] ?? Mail;
            const active = template.id === selectedId;
            return (
              <button
                key={template.id}
                type="button"
                onClick={() => chooseTemplate(template)}
                className={`w-full rounded-2xl border p-4 text-left transition-all ${
                  active
                    ? "border-emerald-500/50 bg-emerald-500/[0.07] ring-2 ring-emerald-500/20"
                    : "border-white/[0.08] bg-white/[0.02] hover:border-white/[0.18] hover:bg-white/[0.04]"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                        active
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-white/[0.05] text-muted-foreground"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="font-medium">{template.name}</span>
                  </div>
                  <span className="rounded-full border border-white/[0.12] px-2.5 py-0.5 text-[11px] text-muted-foreground">
                    {template.category}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {template.description}
                </p>
              </button>
            );
          })}
        </div>
        <p className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3 text-xs leading-5 text-muted-foreground">
          The Welcome email is also sent automatically the moment a new account
          is created. Mailtrap delivers marketing mail to users who haven&apos;t
          unsubscribed, and your plan&apos;s daily sending limit still applies.
        </p>
      </div>

      <div className="space-y-4">
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-heading text-lg font-semibold">
                {selected?.name}
              </h2>
              <p className="text-xs text-muted-foreground">
                Use <code className="text-emerald-300">{"{{name}}"}</code> in the
                subject, headline or message for the recipient&apos;s first name.
              </p>
            </div>
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] text-emerald-300">
              {selected?.category}
            </span>
          </div>

          <div className="space-y-3">
            <div>
              <label
                htmlFor="email-subject"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Subject
              </label>
              <input
                id="email-subject"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                className={inputClass}
                maxLength={160}
              />
            </div>

            <div>
              <label
                htmlFor="email-headline"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Headline
              </label>
              <input
                id="email-headline"
                value={headline}
                onChange={(event) => setHeadline(event.target.value)}
                className={inputClass}
                maxLength={160}
              />
            </div>

            <div>
              <label
                htmlFor="email-message"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Intro message
              </label>
              <textarea
                id="email-message"
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                rows={4}
                className={textareaClass}
                maxLength={3000}
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="email-cta-label"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
                >
                  Button label
                </label>
                <input
                  id="email-cta-label"
                  value={ctaLabel}
                  onChange={(event) => setCtaLabel(event.target.value)}
                  className={inputClass}
                  maxLength={70}
                />
              </div>
              <div>
                <label
                  htmlFor="email-cta-url"
                  className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
                >
                  Button link
                </label>
                <input
                  id="email-cta-url"
                  value={ctaUrl}
                  onChange={(event) => setCtaUrl(event.target.value)}
                  placeholder="/app/pricing"
                  className={inputClass}
                  maxLength={300}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
          <div>
            <label
              htmlFor="email-audience"
              className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
            >
              Audience
            </label>
            <select
              id="email-audience"
              value={audience}
              onChange={(event) => {
                setAudience(event.target.value as EmailAudience);
                setConfirming(false);
                setResult(null);
              }}
              className={`${inputClass} appearance-none`}
            >
              {EMAIL_AUDIENCES.map((option) => {
                const count =
                  option.id === "specific"
                    ? specificCount
                    : counts[option.id];
                return (
                  <option
                    key={option.id}
                    value={option.id}
                    className="bg-[#131a2b]"
                  >
                    {option.label} ({count})
                  </option>
                );
              })}
            </select>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              {EMAIL_AUDIENCES.find((option) => option.id === audience)
                ?.description}
            </p>
          </div>

          {audience === "specific" && (
            <div className="mt-3">
              <label
                htmlFor="email-specific"
                className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-muted-foreground"
              >
                Email addresses
              </label>
              <textarea
                id="email-specific"
                value={emails}
                onChange={(event) => setEmails(event.target.value)}
                rows={3}
                placeholder="trader@example.com, another@example.com"
                className={textareaClass}
              />
              <p className="mt-2 text-xs text-muted-foreground">
                {specificCount} valid address{specificCount === 1 ? "" : "es"}{" "}
                detected.
              </p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handlePreview}
              disabled={previewLoading || !selected}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/[0.16] bg-white/[0.04] px-4 text-sm font-medium transition-colors hover:bg-white/[0.08] disabled:opacity-50"
            >
              {previewLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
              Preview
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirming(true);
                setResult(null);
              }}
              disabled={
                sending ||
                !selected ||
                recipientCount === 0 ||
                (audience === "specific" && specificCount === 0)
              }
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              Send to {recipientCount} user{recipientCount === 1 ? "" : "s"}
            </button>
          </div>

          {confirming && (
            <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/[0.08] p-4">
              <p className="text-sm leading-6 text-amber-200">
                Send <strong>{selected?.name}</strong> to{" "}
                <strong>{recipientCount}</strong> user
                {recipientCount === 1 ? "" : "s"} now? This can&apos;t be undone.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={sending}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-semibold text-emerald-950 transition-colors hover:bg-emerald-400 disabled:opacity-50"
                >
                  {sending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  {sending ? "Sending..." : "Confirm send"}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  disabled={sending}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-white/[0.16] px-4 text-sm transition-colors hover:bg-white/[0.06] disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {result && (
            <div className="mt-4 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.07] p-4">
              <p className="text-sm font-medium text-emerald-300">
                {result.sent} sent
                {result.failed > 0 ? ` · ${result.failed} failed` : ""}
                {result.skipped > 0 ? ` · ${result.skipped} skipped` : ""}
              </p>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {result.attempted} of {result.total} matching recipient
                {result.total === 1 ? "" : "s"} attempted in this send.
                {result.capped
                  ? ` Only the first ${result.capped} were sent; run it again later for the rest.`
                  : ""}
              </p>
            </div>
          )}
        </div>

        {preview && (
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-5">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                Preview
              </h3>
              <p className="truncate text-xs text-muted-foreground">
                {preview.subject}
              </p>
            </div>
            <iframe
              title="Email preview"
              srcDoc={preview.html}
              sandbox=""
              className="h-[560px] w-full rounded-xl border border-white/[0.08] bg-white"
            />
          </div>
        )}
      </div>
    </div>
  );
}
