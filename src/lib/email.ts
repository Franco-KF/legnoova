import { MailtrapClient, type Address } from "mailtrap";
import { APP_URL, SUPPORT_EMAIL, SUPPORT_FROM_NAME } from "./public-url";

export { APP_URL, SUPPORT_EMAIL, SUPPORT_FROM_NAME };

const MAILTRAP_TOKEN =
  process.env.MAILTRAP_TOKEN ||
  process.env.MAILTRAP_API_TOKEN ||
  "";
const MAILTRAP_TEST_INBOX_ID = process.env.MAILTRAP_TEST_INBOX_ID
  ? parseInt(process.env.MAILTRAP_TEST_INBOX_ID, 10)
  : undefined;
const EMAIL_FROM_EMAIL = process.env.EMAIL_FROM_EMAIL || "hello@demomailtrap.co";
const EMAIL_FROM_NAME = process.env.EMAIL_FROM_NAME || "Legnoova";

const DEFAULT_SUPPORT_INBOXES = "ntwarifrank100@gmail.com,ntwarifrank50@gmail.com";

function parseEmails(value: string | undefined): string[] {
  const seen = new Set<string>();
  for (const part of (value || "").split(",")) {
    const email = part.trim().toLowerCase();
    if (email) seen.add(email);
  }
  return Array.from(seen);
}

/**
 * Shared support inbox. Every support request is delivered to all addresses
 * so the team can answer from either account.
 */
export const SUPPORT_INBOX_EMAILS = parseEmails(
  process.env.SUPPORT_INBOX_EMAILS || DEFAULT_SUPPORT_INBOXES
);

let client: MailtrapClient | null = null;

function getClient(): MailtrapClient | null {
  if (!MAILTRAP_TOKEN) {
    return null;
  }
  if (!client) {
    client = new MailtrapClient({
      token: MAILTRAP_TOKEN,
      ...(MAILTRAP_TEST_INBOX_ID ? { testInboxId: MAILTRAP_TEST_INBOX_ID } : {}),
    });
  }
  return client;
}

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  category?: string;
  replyTo?: string;
  from?: Address;
  headers?: Record<string, string>;
}

export async function sendEmail({
  to,
  subject,
  html,
  text,
  category = "transactional",
  replyTo,
  from,
  headers,
}: SendEmailOptions) {
  const recipients = (Array.isArray(to) ? to : [to])
    .map((email) => email.trim())
    .filter(Boolean)
    .map((email) => ({ email }));

  const c = getClient();
  if (!c) {
    // Dev fallback: log the email instead of failing
    console.log(
      `\n[Legnoova DEV EMAIL] To: ${recipients.map((r) => r.email).join(", ")}\nSubject: ${subject}\n${text || html}\n`
    );
    return { ok: true, dev: true };
  }

  const result = await c.send({
    from: from ?? { email: EMAIL_FROM_EMAIL, name: EMAIL_FROM_NAME },
    to: recipients,
    subject,
    ...(html ? { html } : {}),
    ...(text ? { text } : {}),
    ...(category ? { category } : {}),
    ...(replyTo ? { reply_to: { email: replyTo } } : {}),
    ...(headers ? { headers } : {}),
  });

  return { ok: true, dev: false, result };
}
