import { isValidObjectId } from "mongoose";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";
import { verifyUnsubscribeToken } from "@/lib/emails/unsubscribe";

export const runtime = "nodejs";

function page({
  status,
  title,
  message,
}: {
  status: number;
  title: string;
  message: string;
}) {
  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width,initial-scale=1" />
    <title>${title} · Legnoova</title>
  </head>
  <body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#060a0d;color:#e8ecea;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;padding:24px;">
    <div style="max-width:440px;text-align:center;background:#0e1620;border:1px solid #1e2a37;border-radius:18px;padding:36px 28px;">
      <div style="display:inline-block;background:#10b981;color:#04140d;font-weight:700;font-size:12px;letter-spacing:0.12em;text-transform:uppercase;padding:9px 12px;border-radius:8px;">Legnoova</div>
      <h1 style="font-size:24px;margin:20px 0 10px;color:#fff;">${title}</h1>
      <p style="font-size:14px;line-height:1.7;color:#9aa7a1;margin:0;">${message}</p>
      <p style="font-size:12px;color:#6e7b75;margin:22px 0 0;">
        Questions? Email <a href="mailto:support@legnoova.com" style="color:#10b981;text-decoration:none;">support@legnoova.com</a>
      </p>
    </div>
  </body>
</html>`;

  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}

async function handle(req: Request) {
  const token = new URL(req.url).searchParams.get("token");
  const userId = verifyUnsubscribeToken(token);

  if (!userId || !isValidObjectId(userId)) {
    return page({
      status: 400,
      title: "Link not valid",
      message:
        "This unsubscribe link is invalid or has expired. You can manage email preferences from your account settings.",
    });
  }

  try {
    await dbConnect();
    const result = await User.updateOne(
      { _id: userId },
      { $set: { marketingOptOut: true } }
    );

    if (result.matchedCount === 0) {
      return page({
        status: 404,
        title: "Account not found",
        message:
          "We couldn't find an account for this link. It may have already been removed.",
      });
    }

    return page({
      status: 200,
      title: "You're unsubscribed",
      message:
        "You won't receive product updates, promotions or announcements from Legnoova anymore. Account emails such as password resets and signal alerts you enabled will still be delivered.",
    });
  } catch (error) {
    console.error("Unsubscribe error:", error);
    return page({
      status: 500,
      title: "Something went wrong",
      message:
        "We couldn't update your preferences right now. Please try the link again in a moment.",
    });
  }
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
