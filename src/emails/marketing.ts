import { APP_URL, SUPPORT_EMAIL } from "@/lib/public-url";

export type MarketingTemplateId =
  | "welcome"
  | "free-upgrade"
  | "winback"
  | "promo"
  | "announcement"
  | "feature";

export type MarketingCategory = "Lifecycle" | "Revenue" | "Marketing" | "Product";

export interface MarketingTemplate {
  id: MarketingTemplateId;
  name: string;
  description: string;
  category: MarketingCategory;
  defaultSubject: string;
  defaultHeadline: string;
  defaultMessage: string;
  defaultCtaLabel: string;
  defaultCtaPath: string;
  bullets: string[];
  footnote: string;
}

export const MARKETING_TEMPLATES: MarketingTemplate[] = [
  {
    id: "welcome",
    name: "Welcome",
    description:
      "Sent automatically when someone creates an account. Confident, warm, and points to the first chart review.",
    category: "Lifecycle",
    defaultSubject: "Welcome to Legnoova, {{name}} — your clearer edge starts here",
    defaultHeadline: "You just made a smarter trading decision.",
    defaultMessage:
      "Welcome, {{name}}. Legnoova gives you a calm, structured second opinion on every chart — trend, key levels, and a risk-first plan — so you stop guessing and start deciding with clarity.",
    defaultCtaLabel: "Review your first chart",
    defaultCtaPath: "/app/analyze",
    bullets: [
      "Review any chart in seconds — trend, structure and key levels",
      "See a possible entry, stop and targets before you risk a cent",
      "Keep a journal and alerts that hold you to your own rules",
    ],
    footnote:
      "Your free analyses are ready. No card required to start — and you stay in control of every trade.",
  },
  {
    id: "free-upgrade",
    name: "Free → Upgrade",
    description:
      "For users who signed up but never subscribed. Turns free-tier value into a reason to upgrade.",
    category: "Revenue",
    defaultSubject: "{{name}}, your charts deserve the full picture",
    defaultHeadline: "You've seen the second opinion. Now unlock the full edge.",
    defaultMessage:
      "Free analyses show you what clarity feels like. Upgrade for 1,000 reviews a month, live signals, watchlist alerts, the journal and faster analysis — built for traders who plan before they act.",
    defaultCtaLabel: "Start your 7-day free trial",
    defaultCtaPath: "/app/pricing",
    bullets: [
      "1,000 AI chart reviews every month",
      "Live signals and email alerts for the pairs you follow",
      "Full journal, analysis history and watchlists",
      "Priority, faster chart reviews",
    ],
    footnote:
      "7-day free trial · 14-day money-back guarantee · Cancel anytime.",
  },
  {
    id: "winback",
    name: "Win-back",
    description:
      "For canceled or past-due users. Low pressure, keeps the door open without discounts.",
    category: "Revenue",
    defaultSubject: "{{name}}, your seat is still saved",
    defaultHeadline: "Markets move. Your edge can too.",
    defaultMessage:
      "No pressure — but if you're ready to get back to structured, risk-first decisions, your workspace, history and watchlist are exactly where you left them.",
    defaultCtaLabel: "Return to your workspace",
    defaultCtaPath: "/app",
    bullets: [
      "Pick up your journal and past analyses",
      "Re-enable signal alerts in one click",
      "Come back to a 7-day free trial when you're ready",
    ],
    footnote: "Cancel anytime. We'll keep your history safe.",
  },
  {
    id: "promo",
    name: "Promotion / Offer",
    description:
      "A flexible marketing card for offers, seasonal campaigns, referral pushes or launch news.",
    category: "Marketing",
    defaultSubject: "A clearer week starts with one chart",
    defaultHeadline: "Trade the plan, not the noise.",
    defaultMessage:
      "Every clean setup starts with a second opinion. Review your next chart with Legnoova and walk into the week knowing exactly where your entry, stop and targets sit.",
    defaultCtaLabel: "Analyze a chart now",
    defaultCtaPath: "/app/analyze",
    bullets: [
      "One chart review, seven strategy lenses",
      "A clear plan you can actually follow",
      "Risk-first by design",
    ],
    footnote:
      "Trading involves risk. Legnoova is a decision-support tool, not financial advice.",
  },
  {
    id: "announcement",
    name: "Announcement",
    description:
      "Product news, a company update or a maintenance note. Every field is editable before sending.",
    category: "Product",
    defaultSubject: "Something new in your Legnoova workspace",
    defaultHeadline: "Here's what just got better.",
    defaultMessage:
      "We've been shipping improvements to your workspace. Open Legnoova to see the latest updates and put them to work on your next chart.",
    defaultCtaLabel: "Open your workspace",
    defaultCtaPath: "/app",
    bullets: [
      "Faster analysis and cleaner signals",
      "Built directly from trader feedback",
      "More clarity, less noise",
    ],
    footnote: "Questions? Just reply to this email — support reads every message.",
  },
  {
    id: "feature",
    name: "Feature spotlight",
    description:
      "Highlight one feature — AI analysis, signals, journal, alerts or MT5 automation.",
    category: "Product",
    defaultSubject: "Small upgrade. Bigger clarity.",
    defaultHeadline: "Meet the tools doing the heavy lifting.",
    defaultMessage:
      "A quick tour of the Legnoova features traders lean on most — built to turn a noisy chart into a plan you can actually follow.",
    defaultCtaLabel: "Explore the features",
    defaultCtaPath: "/features",
    bullets: [
      "AI chart analysis across seven strategy lenses",
      "Signals with a possible entry, stop and targets",
      "Journal and alerts to keep you accountable",
    ],
    footnote: "Available in your workspace today.",
  },
];

export function getMarketingTemplate(
  id: string | null | undefined
): MarketingTemplate | undefined {
  return MARKETING_TEMPLATES.find((template) => template.id === id);
}

export function isMarketingTemplateId(
  value: string
): value is MarketingTemplateId {
  return MARKETING_TEMPLATES.some((template) => template.id === value);
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function firstName(name: string | undefined): string {
  const trimmed = (name || "").trim();
  if (!trimmed) return "trader";
  return trimmed.split(/\s+/)[0];
}

function fillName(value: string, name: string | undefined): string {
  return value.replace(/\{\{\s*name\s*\}\}/gi, firstName(name));
}

function resolveCtaUrl(path: string | undefined, fallback: string): string {
  const value = (path || "").trim();
  if (!value) return `${APP_URL}${fallback}`;
  if (value.startsWith("/")) return `${APP_URL}${value}`;
  if (value.startsWith(`${APP_URL}/`) || value === APP_URL) return value;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (host === "legnoova.com" || host === "www.legnoova.com") {
      return url.toString();
    }
  } catch {
    /* fall through */
  }
  return `${APP_URL}${fallback}`;
}

function bulletRow(text: string): string {
  return `
    <tr>
      <td style="padding:0 0 12px 0;vertical-align:top;width:26px;">
        <div style="width:20px;height:20px;border-radius:999px;background:#10b981;color:#04140d;font:700 12px/20px Arial,sans-serif;text-align:center;">&#10003;</div>
      </td>
      <td style="padding:0 0 12px 8px;color:#c9d2ce;font:14px/1.6 Arial,sans-serif;">${escapeHtml(text)}</td>
    </tr>
  `;
}

export interface RenderMarketingEmailInput {
  templateId: MarketingTemplateId | string;
  name?: string;
  subject?: string;
  headline?: string;
  message?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  unsubscribeUrl?: string;
}

export interface RenderedMarketingEmail {
  subject: string;
  html: string;
  text: string;
}

export function renderMarketingEmail(
  input: RenderMarketingEmailInput
): RenderedMarketingEmail {
  const template =
    getMarketingTemplate(input.templateId) ?? MARKETING_TEMPLATES[0];

  const subject = fillName(
    (input.subject?.trim() || template.defaultSubject).replace(/[\r\n]+/g, " "),
    input.name
  ).slice(0, 160);

  const headline = fillName(
    input.headline?.trim() || template.defaultHeadline,
    input.name
  );
  const message = fillName(
    input.message?.trim() || template.defaultMessage,
    input.name
  );
  const ctaLabel = (input.ctaLabel?.trim() || template.defaultCtaLabel).slice(
    0,
    70
  );
  const ctaUrl = resolveCtaUrl(input.ctaUrl, template.defaultCtaPath);
  const unsubscribeUrl = input.unsubscribeUrl?.trim() || `${APP_URL}/app/settings`;

  const safeHeadline = escapeHtml(headline);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br/>");
  const safeCtaLabel = escapeHtml(ctaLabel);
  const safeFootnote = escapeHtml(template.footnote);
  const safeUnsub = escapeHtml(unsubscribeUrl);
  const safeSupport = escapeHtml(SUPPORT_EMAIL);
  const preheader = escapeHtml(message.slice(0, 140));

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="color-scheme" content="dark light" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#060a0d;">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${preheader}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#060a0d;">
      <tr>
        <td align="center" style="padding:32px 12px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">
            <tr>
              <td style="padding:0 4px 18px 4px;">
                <span style="display:inline-block;background:#10b981;color:#04140d;font:700 12px/1 Arial,sans-serif;letter-spacing:0.12em;padding:9px 12px;border-radius:8px;text-transform:uppercase;">Legnoova</span>
                <span style="color:#6e7b75;font:12px/1 Arial,sans-serif;padding-left:8px;">AI trading clarity</span>
              </td>
            </tr>
            <tr>
              <td style="background-color:#0e1620;border:1px solid #1e2a37;border-radius:18px;padding:34px 32px 30px 32px;">
                <p style="margin:0 0 12px 0;color:#10b981;font:700 11px/1 Arial,sans-serif;letter-spacing:0.16em;text-transform:uppercase;">${escapeHtml(template.category)}</p>
                <h1 style="margin:0 0 14px 0;color:#ffffff;font:700 27px/1.25 Arial,sans-serif;">${safeHeadline}</h1>
                <p style="margin:0 0 24px 0;color:#9aa7a1;font:15px/1.7 Arial,sans-serif;">${safeMessage}</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 24px 0;">
                  ${template.bullets.map(bulletRow).join("")}
                </table>
                <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 22px 0;">
                  <tr>
                    <td style="border-radius:12px;background-color:#10b981;">
                      <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;padding:14px 28px;border-radius:12px;color:#04140d;font:700 15px/1 Arial,sans-serif;text-decoration:none;">${safeCtaLabel} &rarr;</a>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 20px 0;color:#7d8a84;font:13px/1.6 Arial,sans-serif;">${safeFootnote}</p>
                <div style="border-top:1px solid #1e2a37;padding-top:16px;">
                  <p style="margin:0;color:#6e7b75;font:12px/1.6 Arial,sans-serif;">Risk-first by design. Legnoova gives you analysis and structure — you stay in control of every trade. Trading involves risk and past performance does not guarantee future results.</p>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 8px 0 8px;text-align:center;">
                <p style="margin:0 0 6px 0;color:#8a968f;font:12px/1.6 Arial,sans-serif;">Legnoova AI &middot; <a href="mailto:${safeSupport}" style="color:#10b981;text-decoration:none;">${safeSupport}</a></p>
                <p style="margin:0;color:#5d6963;font:11px/1.6 Arial,sans-serif;">You're receiving this because you created a Legnoova account. <a href="${safeUnsub}" style="color:#8a968f;text-decoration:underline;">Unsubscribe from product updates</a>.</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    `LEGNOOVA — ${subject}`,
    "",
    headline,
    "",
    message,
    "",
    ...template.bullets.map((bullet) => `- ${bullet}`),
    "",
    `${ctaLabel}: ${ctaUrl}`,
    "",
    template.footnote,
    "",
    "Risk-first by design. Legnoova gives you analysis and structure — you stay in control of every trade. Trading involves risk and past performance does not guarantee future results.",
    "",
    `Support: ${SUPPORT_EMAIL}`,
    `Unsubscribe from product updates: ${unsubscribeUrl}`,
  ].join("\n");

  return { subject, html, text };
}
