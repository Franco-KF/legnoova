import { sendEmail, SUPPORT_EMAIL } from "@/lib/email";
import {
  renderMarketingEmail,
  type MarketingTemplateId,
} from "@/emails/marketing";
import { createUnsubscribeUrl } from "./unsubscribe";

export interface MarketingUser {
  id: string;
  name?: string;
  email: string;
  marketingOptOut?: boolean;
}

export interface MarketingEmailOptions {
  templateId: MarketingTemplateId;
  subject?: string;
  headline?: string;
  message?: string;
  ctaLabel?: string;
  ctaUrl?: string;
}

function listUnsubscribeHeaders(unsubscribeUrl: string): Record<string, string> {
  return {
    "List-Unsubscribe": `<${unsubscribeUrl}>, <mailto:${SUPPORT_EMAIL}?subject=unsubscribe>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

export async function sendMarketingEmail(
  user: MarketingUser,
  options: MarketingEmailOptions
) {
  if (user.marketingOptOut) {
    return { ok: true, skipped: true as const };
  }

  const unsubscribeUrl = createUnsubscribeUrl(user.id);
  const rendered = renderMarketingEmail({
    ...options,
    name: user.name,
    unsubscribeUrl,
  });

  const result = await sendEmail({
    to: user.email,
    subject: rendered.subject,
    html: rendered.html,
    text: rendered.text,
    category: `marketing:${options.templateId}`,
    replyTo: SUPPORT_EMAIL,
    headers: listUnsubscribeHeaders(unsubscribeUrl),
  });

  return { ...result, skipped: false as const };
}

export async function sendWelcomeEmail(user: MarketingUser) {
  return sendMarketingEmail(user, { templateId: "welcome" });
}
