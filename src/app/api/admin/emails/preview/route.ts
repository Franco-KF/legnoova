import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdmin } from "@/lib/admin/auth";
import { APP_URL } from "@/lib/email";
import {
  isMarketingTemplateId,
  renderMarketingEmail,
} from "@/emails/marketing";

export const runtime = "nodejs";

const previewSchema = z.object({
  templateId: z
    .string()
    .refine(isMarketingTemplateId, "Unknown email template"),
  subject: z.string().trim().max(160).optional(),
  headline: z.string().trim().max(160).optional(),
  message: z.string().trim().max(3000).optional(),
  ctaLabel: z.string().trim().max(70).optional(),
  ctaUrl: z.string().trim().max(300).optional(),
  name: z.string().trim().max(80).optional(),
});

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const parsed = previewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid request" },
      { status: 400 }
    );
  }

  const rendered = renderMarketingEmail({
    ...parsed.data,
    name: parsed.data.name || "Alex",
    unsubscribeUrl: `${APP_URL}/api/unsubscribe?token=preview`,
  });

  return NextResponse.json(rendered);
}
