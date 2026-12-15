import { NextResponse } from "next/server";
import { z } from "zod";
import {
  sendEmail,
  SUPPORT_EMAIL,
  SUPPORT_FROM_NAME,
  SUPPORT_INBOX_EMAILS,
} from "@/lib/email";
import {
  supportAckHtml,
  supportAckText,
  supportRequestHtml,
  supportRequestText,
} from "@/emails/support";
import { rateLimitAsync, rateLimitResponse } from "@/lib/rate-limit";
import { rejectCrossOrigin } from "@/lib/auth/request";

export const runtime = "nodejs";

const supportSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name").max(120),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address"),
  topic: z.string().trim().max(80).optional().default("General question"),
  message: z
    .string()
    .trim()
    .min(10, "Please add a few more details")
    .max(5000, "Please keep your message under 5000 characters"),
  website: z.string().optional(),
});

export async function POST(req: Request) {
  const crossOrigin = rejectCrossOrigin(req);
  if (crossOrigin) return crossOrigin;

  const limited = rateLimitResponse(
    await rateLimitAsync(req, {
      key: "support:contact",
      limit: 5,
      windowMs: 15 * 60 * 1000,
    })
  );
  if (limited) return limited;

  try {
    const body = await req.json().catch(() => null);
    const parsed = supportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid request" },
        { status: 400 }
      );
    }

    const { name, email, topic, message, website } = parsed.data;

    // Honeypot: bots fill hidden fields. Pretend success, send nothing.
    if (website) {
      return NextResponse.json({ message: "Thanks, we received your message." });
    }

    const recipients =
      SUPPORT_INBOX_EMAILS.length > 0 ? SUPPORT_INBOX_EMAILS : [SUPPORT_EMAIL];
    const data = { name, email, topic, message };

    await sendEmail({
      to: recipients,
      subject: `[Legnoova Support] ${topic} — ${name}`,
      html: supportRequestHtml(data),
      text: supportRequestText(data),
      category: "support-request",
      replyTo: email,
    });

    try {
      await sendEmail({
        to: email,
        subject: "We received your message — Legnoova Support",
        html: supportAckHtml({ name, message, supportEmail: SUPPORT_EMAIL }),
        text: supportAckText({ name, message, supportEmail: SUPPORT_EMAIL }),
        category: "support-ack",
        replyTo: SUPPORT_EMAIL,
        from: { email: SUPPORT_EMAIL, name: SUPPORT_FROM_NAME },
      });
    } catch (error) {
      console.error("Support acknowledgement email failed:", error);
    }

    return NextResponse.json({
      message: "Thanks, we received your message. We'll reply within 1 business day.",
    });
  } catch (error) {
    console.error("Support request email failed:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again in a moment." },
      { status: 500 }
    );
  }
}
