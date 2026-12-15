import { APP_URL, SUPPORT_EMAIL } from "@/lib/public-url";

const BRAND_MARK_URL = `${APP_URL}/email/logo-mark.png`;
const HERO_IMAGE_URL = `${APP_URL}/email/hero.png`;
const FAVICON_URL = `${APP_URL}/icon.svg`;
const APPLE_ICON_URL = `${APP_URL}/apple-icon`;

const FONT_STACK =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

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
      <td style="padding:0 0 11px 0;vertical-align:top;width:24px;">
        <div style="width:18px;height:18px;border-radius:999px;background-color:#10b981;color:#04140d;font-family:Arial,sans-serif;font-size:11px;line-height:18px;font-weight:700;text-align:center;">&#10003;</div>
      </td>
      <td style="padding:0 0 11px 9px;color:#c3d0c9;font-family:${FONT_STACK};font-size:14px;line-height:1.6;">${escapeHtml(text)}</td>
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
  const safeCategory = escapeHtml(template.category);
  const safeFootnote = escapeHtml(template.footnote);
  const safeUnsub = escapeHtml(unsubscribeUrl);
  const safeSupport = escapeHtml(SUPPORT_EMAIL);
  const safeAppUrl = escapeHtml(APP_URL);
  const safeBrandMark = escapeHtml(BRAND_MARK_URL);
  const safeHeroImage = escapeHtml(HERO_IMAGE_URL);
  const safeFavicon = escapeHtml(FAVICON_URL);
  const safeAppleIcon = escapeHtml(APPLE_ICON_URL);
  const preheader = escapeHtml(message.slice(0, 140));

  const html = `<!doctype html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <meta name="x-apple-disable-message-reformatting" />
    <meta name="color-scheme" content="dark light" />
    <meta name="supported-color-schemes" content="dark light" />
    <title>${escapeHtml(subject)}</title>
    <link rel="icon" type="image/svg+xml" href="${safeFavicon}" />
    <link rel="apple-touch-icon" href="${safeAppleIcon}" />
    <style>
      @media (max-width: 620px) {
        .email-container { width: 100% !important; }
        .email-padding { padding-left: 22px !important; padding-right: 22px !important; }
        .email-hero { width: 100% !important; height: auto !important; }
        .email-h1 { font-size: 26px !important; line-height: 1.28 !important; }
        .email-btn a { display: block !important; text-align: center !important; }
        .email-brand-domain { display: none !important; }
        .email-stat { padding-left: 4px !important; padding-right: 4px !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;width:100%;background-color:#050807;">
    <div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;color:transparent;font-size:1px;line-height:1px;mso-hide:all;">${preheader}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#050807;">
      <tr>
        <td align="center" style="padding:28px 12px 40px 12px;">
          <table role="presentation" class="email-container" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;">
            <tr>
              <td style="padding:0 4px 16px 4px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="left" style="vertical-align:middle;">
                      <a href="${safeAppUrl}" style="text-decoration:none;">
                        <img src="${safeBrandMark}" width="38" height="38" alt="Legnoova" style="display:inline-block;vertical-align:middle;border:0;border-radius:10px;" />
                        <span style="display:inline-block;vertical-align:middle;padding-left:10px;color:#f2f7f4;font-family:${FONT_STACK};font-size:18px;line-height:38px;font-weight:700;letter-spacing:-0.3px;">Legnoova</span>
                        <span style="display:inline-block;vertical-align:middle;margin-left:6px;padding:3px 6px;border:1px solid rgba(52,211,153,0.35);border-radius:6px;color:#6ee7b7;font-family:${FONT_STACK};font-size:9px;line-height:1;font-weight:700;letter-spacing:0.12em;">AI</span>
                      </a>
                    </td>
                    <td class="email-brand-domain" align="right" style="vertical-align:middle;color:#647a70;font-family:${FONT_STACK};font-size:12px;line-height:1.4;">
                      <a href="${safeAppUrl}" style="color:#8aa398;text-decoration:none;">legnoova.com</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="font-size:0;line-height:0;">
                <a href="${escapeHtml(ctaUrl)}" style="text-decoration:none;">
                  <img src="${safeHeroImage}" width="600" height="225" alt="Legnoova AI chart review — trend, key levels and a risk-first plan" class="email-hero" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:16px 16px 0 0;background-color:#07110d;" />
                </a>
              </td>
            </tr>
            <tr>
              <td style="background-color:#0b1511;border:1px solid #182820;border-top:0;border-radius:0 0 18px 18px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="33%" height="3" style="height:3px;background-color:#34d399;font-size:0;line-height:0;">&nbsp;</td>
                    <td width="34%" height="3" style="height:3px;background-color:#2dd4bf;font-size:0;line-height:0;">&nbsp;</td>
                    <td width="33%" height="3" style="height:3px;background-color:#22d3ee;font-size:0;line-height:0;">&nbsp;</td>
                  </tr>
                </table>
                <div class="email-padding" style="padding:32px 38px 34px 38px;">
                  <p style="margin:0 0 14px 0;color:#34d399;font-family:${FONT_STACK};font-size:11px;line-height:1.2;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;">
                    <span style="display:inline-block;width:6px;height:6px;border-radius:6px;background-color:#34d399;vertical-align:middle;margin-right:8px;"></span>${safeCategory}
                  </p>
                  <h1 class="email-h1" style="margin:0 0 14px 0;color:#ffffff;font-family:${FONT_STACK};font-size:30px;line-height:1.22;font-weight:800;letter-spacing:-0.6px;">${safeHeadline}</h1>
                  <p style="margin:0 0 24px 0;color:#a9b8b0;font-family:${FONT_STACK};font-size:15px;line-height:1.7;">${safeMessage}</p>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#08120e;border:1px solid #15251d;border-radius:14px;margin:0 0 22px 0;">
                    <tr>
                      <td style="padding:18px 20px 8px 20px;">
                        <p style="margin:0 0 12px 0;color:#6f8a7d;font-family:${FONT_STACK};font-size:10px;line-height:1.2;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;">Inside your workspace</p>
                        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                          ${template.bullets.map(bulletRow).join("")}
                        </table>
                      </td>
                    </tr>
                  </table>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #15251d;border-bottom:1px solid #15251d;margin:0 0 26px 0;">
                    <tr>
                      <td class="email-stat" width="33.33%" align="center" style="padding:14px 6px;vertical-align:top;">
                        <p style="margin:0;color:#e8f2ec;font-family:${FONT_STACK};font-size:18px;line-height:1.1;font-weight:800;">7</p>
                        <p style="margin:4px 0 0 0;color:#6f8a7d;font-family:${FONT_STACK};font-size:11px;line-height:1.35;">strategy lenses</p>
                      </td>
                      <td class="email-stat" width="33.33%" align="center" style="padding:14px 6px;vertical-align:top;border-left:1px solid #15251d;border-right:1px solid #15251d;">
                        <p style="margin:0;color:#e8f2ec;font-family:${FONT_STACK};font-size:18px;line-height:1.1;font-weight:800;">3</p>
                        <p style="margin:4px 0 0 0;color:#6f8a7d;font-family:${FONT_STACK};font-size:11px;line-height:1.35;">trade levels</p>
                      </td>
                      <td class="email-stat" width="33.33%" align="center" style="padding:14px 6px;vertical-align:top;">
                        <p style="margin:0;color:#e8f2ec;font-family:${FONT_STACK};font-size:18px;line-height:1.1;font-weight:800;">1</p>
                        <p style="margin:4px 0 0 0;color:#6f8a7d;font-family:${FONT_STACK};font-size:11px;line-height:1.35;">clear plan</p>
                      </td>
                    </tr>
                  </table>
                  <table role="presentation" class="email-btn" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 18px 0;">
                    <tr>
                      <td align="left">
                        <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background-color:#10b981;color:#04140d;font-family:${FONT_STACK};font-size:15px;line-height:1;font-weight:700;text-decoration:none;padding:15px 28px;border-radius:12px;box-shadow:0 8px 20px rgba(16,185,129,0.22);">${safeCtaLabel} &rarr;</a>
                      </td>
                    </tr>
                  </table>
                  <p style="margin:0 0 22px 0;color:#7d9087;font-family:${FONT_STACK};font-size:13px;line-height:1.65;">${safeFootnote}</p>
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #15251d;">
                    <tr>
                      <td width="30" style="padding:18px 10px 0 0;vertical-align:top;">
                        <img src="${safeBrandMark}" width="22" height="22" alt="" style="display:block;border:0;border-radius:6px;opacity:0.9;" />
                      </td>
                      <td style="padding:16px 0 0 0;color:#6f8a7d;font-family:${FONT_STACK};font-size:12px;line-height:1.65;">
                        <strong style="color:#a9b8b0;font-weight:600;">Risk-first by design.</strong> You get analysis and structure — you stay in control of every trade.
                      </td>
                    </tr>
                  </table>
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 10px 0 10px;text-align:center;">
                <p style="margin:0 0 8px 0;color:#7e8f86;font-family:${FONT_STACK};font-size:12px;line-height:1.65;">
                  <span style="color:#e8f2ec;font-weight:600;">Legnoova AI</span> &middot;
                  <a href="${safeAppUrl}" style="color:#34d399;text-decoration:none;">legnoova.com</a> &middot;
                  <a href="mailto:${safeSupport}" style="color:#34d399;text-decoration:none;">${safeSupport}</a>
                </p>
                <p style="margin:0 0 10px 0;color:#5d6c64;font-family:${FONT_STACK};font-size:11px;line-height:1.65;">
                  You're receiving this because you have a Legnoova account.
                  <a href="${safeUnsub}" style="color:#8aa398;text-decoration:underline;">Unsubscribe from product updates</a>.
                </p>
                <p style="margin:0;color:#445149;font-family:${FONT_STACK};font-size:10px;line-height:1.65;">
                  Trading involves risk. Past performance does not guarantee future results. Legnoova is a decision-support tool, not financial advice.
                </p>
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
