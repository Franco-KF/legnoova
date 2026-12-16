import { redirect } from "next/navigation";
import { Sparkles, Users } from "lucide-react";
import { isAdmin } from "@/lib/admin/auth";
import { ADMIN_LOGIN_PATH } from "@/lib/admin/paths";
import { getAudienceCounts } from "@/lib/admin/audiences";
import { parseEmailList } from "@/lib/admin/audience-options";
import { MARKETING_TEMPLATES } from "@/emails/marketing";
import { EmailComposer } from "@/components/admin/email-composer";

export default async function AdminEmailsPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  if (!(await isAdmin())) {
    redirect(ADMIN_LOGIN_PATH);
  }

  const sp = await searchParams;
  const initialEmails = sp.to ? parseEmailList(sp.to) : [];

  let counts = { all: 0, free: 0, subscribers: 0, canceled: 0 };
  let loadError: string | null = null;
  try {
    counts = await getAudienceCounts();
  } catch (error) {
    console.error("Admin email audience load error:", error);
    loadError = "Could not load audience counts.";
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-emerald-400/80">
            Growth
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold">Email center</h1>
          <p className="text-sm text-muted-foreground">
            Choose a template, pick an audience, preview and send through
            Mailtrap.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 text-[11px] text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
            {MARKETING_TEMPLATES.length} templates
          </span>
          <span className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/[0.09] bg-white/[0.03] px-3 text-[11px] text-muted-foreground">
            <Users className="h-3.5 w-3.5 text-cyan-300" />
            {counts.all.toLocaleString()} reachable
          </span>
        </div>
      </header>

      {loadError && (
        <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {loadError}
        </div>
      )}

      <EmailComposer
        templates={MARKETING_TEMPLATES}
        counts={counts}
        initialEmails={initialEmails}
      />
    </div>
  );
}
