import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/admin/auth";
import {
  findAudienceUsers,
  MAX_RECIPIENTS,
} from "@/lib/admin/audiences";
import {
  isEmailAudience,
  parseEmailList,
} from "@/lib/admin/audience-options";
import { getMarketingTemplate } from "@/emails/marketing";
import { sendMarketingEmail } from "@/lib/emails/marketing-send";
import { rateLimitAsync, rateLimitResponse } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const maxDuration = 300;

const SEND_BATCH_SIZE = 5;

const sendSchema = z.object({
  templateId: z.string().min(1),
  audience: z.string().refine(isEmailAudience, "Unknown audience"),
  emails: z.string().max(20000).optional(),
  subject: z.string().trim().max(160).optional(),
  headline: z.string().trim().max(160).optional(),
  message: z.string().trim().max(3000).optional(),
  ctaLabel: z.string().trim().max(70).optional(),
  ctaUrl: z.string().trim().max(300).optional(),
});

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const limited = rateLimitResponse(
    await rateLimitAsync(req, {
      key: "admin:emails:send",
      limit: 6,
      windowMs: 15 * 60 * 1000,
    })
  );
  if (limited) return limited;

  try {
    const body = await req.json().catch(() => null);
    const parsed = sendSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const template = getMarketingTemplate(parsed.data.templateId);
    if (!template) {
      return NextResponse.json(
        { error: "Unknown email template" },
        { status: 400 }
      );
    }

    const { audience, emails } = parsed.data;
    if (audience === "specific" && parseEmailList(emails).length === 0) {
      return NextResponse.json(
        { error: "Add at least one valid email address" },
        { status: 400 }
      );
    }

    const { users, total } = await findAudienceUsers(audience, emails);
    if (users.length === 0) {
      return NextResponse.json(
        { error: "No users match this audience" },
        { status: 404 }
      );
    }

    const options = {
      templateId: template.id,
      subject: parsed.data.subject,
      headline: parsed.data.headline,
      message: parsed.data.message,
      ctaLabel: parsed.data.ctaLabel,
      ctaUrl: parsed.data.ctaUrl,
    };

    let sent = 0;
    let failed = 0;
    let skipped = 0;

    for (let i = 0; i < users.length; i += SEND_BATCH_SIZE) {
      const batch = users.slice(i, i + SEND_BATCH_SIZE);
      const results = await Promise.allSettled(
        batch.map((user) => sendMarketingEmail(user, options))
      );

      for (const result of results) {
        if (result.status === "rejected") {
          failed += 1;
        } else if (result.value.skipped) {
          skipped += 1;
        } else {
          sent += 1;
        }
      }
    }

    return NextResponse.json({
      template: template.name,
      audience,
      total,
      attempted: users.length,
      capped: total > users.length ? MAX_RECIPIENTS : null,
      sent,
      skipped,
      failed,
    });
  } catch (error) {
    console.error("Admin email send error:", error);
    return NextResponse.json(
      { error: "Something went wrong while sending emails" },
      { status: 500 }
    );
  }
}
